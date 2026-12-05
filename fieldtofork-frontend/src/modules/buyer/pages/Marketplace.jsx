import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search, ShoppingCart, SlidersHorizontal, Store, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import { Input, Select } from "../../../components/ui/FormFields";
import { Skeleton } from "../../../components/ui/Loader";
import PageHeader from "../../../components/dashboard/PageHeader";
import EmptyState from "../../../components/dashboard/EmptyState";
import CropCard from "../components/CropCard";
import { useAsync } from "../../../hooks/useAsync";
import { addToCart, getWishlistIds, listAvailableCrops, toggleWishlist } from "../services/buyer.service";

const PAGE_SIZE = 9;
const categories = [
  { value: "wheat", label: "Wheat" }, { value: "rice", label: "Rice" }, { value: "maize", label: "Maize" }, { value: "cotton", label: "Cotton" },
  { value: "vegetables", label: "Vegetables" }, { value: "fruits", label: "Fruits" }, { value: "other", label: "Other" },
];
const sorts = [
  { value: "new", label: "Newest harvest" }, { value: "price_asc", label: "Price: low to high" }, { value: "price_desc", label: "Price: high to low" }, { value: "stock", label: "Most stock" },
];
const initial = { q: "", category: "", min: "", max: "", location: "", sort: "new" };

export default function Marketplace() {
  const { data, loading, error } = useAsync(listAvailableCrops, []);
  const [f, setF] = useState(initial);
  const [page, setPage] = useState(1);
  const [wished, setWished] = useState([]);
  const [adding, setAdding] = useState("");
  const [notice, setNotice] = useState(null); // { type, text }

  useEffect(() => { getWishlistIds().then(setWished); }, []);
  useEffect(() => setPage(1), [f]);
  const set = (e) => setF((x) => ({ ...x, [e.target.name]: e.target.value }));

  // FR-3.3: search + filter by name, category, price range, location; plus sorting and pagination.
  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const loc = f.location.trim().toLowerCase();
    const list = (data || []).filter((c) =>
      (!q || c.name.toLowerCase().includes(q)) &&
      (!f.category || c.category === f.category) &&
      (f.min === "" || c.pricePerUnit >= Number(f.min)) &&
      (f.max === "" || c.pricePerUnit <= Number(f.max)) &&
      (!loc || c.location.toLowerCase().includes(loc))
    );
    const sorters = {
      new: (a, b) => new Date(b.harvestDate) - new Date(a.harvestDate),
      price_asc: (a, b) => a.pricePerUnit - b.pricePerUnit,
      price_desc: (a, b) => b.pricePerUnit - a.pricePerUnit,
      stock: (a, b) => b.quantityAvailable - a.quantityAvailable,
    };
    return [...list].sort(sorters[f.sort]);
  }, [data, f]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const dirty = JSON.stringify(f) !== JSON.stringify(initial);

  async function wish(id) { setWished(await toggleWishlist(id)); }
  async function add(id) {
    setAdding(id); setNotice(null);
    try {
      await addToCart(id, 1);
      setNotice({ type: "ok", text: "Added to your cart." });
    } catch (e) {
      setNotice({ type: "err", text: e.message });
    } finally {
      setAdding("");
    }
  }

  return (
    <>
      <PageHeader title="Marketplace" description="Fresh produce listed directly by farmers. No middlemen." actions={<Button to="/buyer/cart" variant="outline" size="sm" leftIcon={ShoppingCart}>View cart</Button>} />

      <div className="mb-5 rounded-2xl border border-line bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2"><Input label="Search crop" name="q" value={f.q} onChange={set} icon={Search} placeholder="e.g. wheat, mango" /></div>
          <Select label="Category" name="category" value={f.category} onChange={set} options={categories} placeholder="All categories" />
          <Input label="Min price (Rs)" name="min" type="number" min="0" value={f.min} onChange={set} />
          <Input label="Max price (Rs)" name="max" type="number" min="0" value={f.max} onChange={set} />
          <Input label="Location" name="location" value={f.location} onChange={set} placeholder="City or province" />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-sm text-ink-soft"><SlidersHorizontal className="h-4 w-4" />{filtered.length} listing{filtered.length === 1 ? "" : "s"} found</p>
          <div className="flex items-center gap-2">
            <div className="w-48"><Select name="sort" value={f.sort} onChange={set} options={sorts} aria-label="Sort by" /></div>
            {dirty && <Button size="sm" variant="ghost" leftIcon={X} onClick={() => setF(initial)}>Clear</Button>}
          </div>
        </div>
      </div>

      {(error || notice) && (
        <p role="status" className={`mb-4 rounded-xl p-3 text-sm ${error || notice.type === "err" ? "bg-danger/5 text-danger" : "bg-leaf-50 text-leaf-600"}`}>
          {error || notice.text} {notice?.type === "ok" && <Link to="/buyer/cart" className="font-semibold underline">Go to cart</Link>}
        </p>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-80" />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Store} title="No results found" description="Try a different search or clear the filters." action={dirty && <Button size="sm" onClick={() => setF(initial)}>Clear filters</Button>} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((c) => <CropCard key={c.id} crop={c} wished={wished.includes(c.id)} onWish={wish} onAdd={add} adding={adding === c.id} />)}
          </div>
          {pages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <Button size="sm" variant="outline" leftIcon={ChevronLeft} disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <span className="text-sm text-ink-soft">Page {page} of {pages}</span>
              <Button size="sm" variant="outline" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="ms-1 h-4 w-4" /></Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
