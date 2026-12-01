// import { useEffect, useState } from "react";
// import { Link, NavLink, useLocation } from "react-router-dom";
// import { AnimatePresence, motion } from "framer-motion";
// import { Globe, Menu, X } from "lucide-react";
// import Logo from "../brand/Logo";
// import Button from "../ui/Button";
// import Container from "./Container";
// import { useLanguage } from "../../context/LanguageContext";
// import { cn } from "../../utils/cn";

// const links = [
//   { key: "nav.home", to: "/" },
//   { key: "nav.marketplace", to: "/marketplace" },
//   { key: "nav.mandi", to: "/mandi-prices" },
//   { key: "nav.weather", to: "/weather" },
//   { key: "nav.how", to: "/how-it-works" },
//   { key: "nav.about", to: "/about" },
  
// ];

// /**
//  * transparentTop: when true, the bar is transparent over a dark hero until the page is scrolled.
//  */
// export default function Navbar({ transparentTop = false }) {
//   const [scrolled, setScrolled] = useState(false);
//   const [open, setOpen] = useState(false);
//   const { pathname } = useLocation();
//   const { lang, toggleLanguage, t } = useLanguage();

//   useEffect(() => {
//     const onScroll = () => setScrolled(window.scrollY > 16);
//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => window.removeEventListener("scroll", onScroll);
//   }, []);

//   useEffect(() => {
//     setOpen(false);
//   }, [pathname]);

//   const solid = scrolled || !transparentTop || open;

//   const linkClass = ({ isActive }) =>
//     cn(
//       "border-b-2 py-1 text-sm font-medium transition-colors",
//       isActive ? "border-harvest-500 font-semibold" : "border-transparent",
//       solid
//         ? isActive ? "text-brand-600" : "text-ink-soft hover:text-brand-600"
//         : isActive ? "text-white" : "text-white/80 hover:text-white"
//     );

//   return (
//     <header
//       className={cn(
//         "fixed inset-x-0 top-0 z-40 transition-all duration-300",
//         solid ? "border-b border-line bg-surface-page/85 backdrop-blur-md" : "border-b border-transparent bg-transparent"
//       )}
//     >
//       <Container className="flex h-16 items-center justify-between gap-6">
//         <Link to="/" aria-label="FieldToFork home" className="shrink-0">
//           <Logo size={36} theme={solid ? "light" : "dark"} />
//         </Link>

//         <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
//           {links.map((l) => (
//             <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkClass}>
//               {t(l.key)}
//             </NavLink>
//           ))}
//         </nav>

//         <div className="hidden items-center gap-2 lg:flex">
//           <button
//             type="button"
//             onClick={toggleLanguage}
//             className={cn(
//               "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
//               solid ? "text-ink-soft hover:bg-brand-50" : "text-white/90 hover:bg-white/10"
//             )}
//             aria-label={lang === "en" ? "Switch to Urdu" : "Switch to English"}
//           >
//             <Globe className="h-4 w-4" aria-hidden="true" />
//             {lang === "en" ? "اردو" : "EN"}
//           </button>
//           <Button to="/login" variant={solid ? "ghost" : "outline-light"} size="sm">
//             {t("nav.login")}
//           </Button>
//           <Button to="/register" variant="cta" size="sm">
//             {t("nav.start")}
//           </Button>
//         </div>

//         <button
//           type="button"
//           onClick={() => setOpen((o) => !o)}
//           className={cn(
//             "rounded-lg p-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 lg:hidden",
//             solid ? "text-brand-900 hover:bg-brand-50" : "text-white hover:bg-white/10"
//           )}
//           aria-label={open ? t("nav.close") : t("nav.menu")}
//           aria-expanded={open}
//         >
//           {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
//         </button>
//       </Container>

//       <AnimatePresence>
//         {open && (
//           <motion.div
//             initial={{ opacity: 0, y: -8 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -8 }}
//             transition={{ duration: 0.18 }}
//             className="border-t border-line bg-surface-page lg:hidden"
//           >
//             <Container className="flex flex-col gap-1 py-4">
//               {links.map((l) => (
//                 <NavLink
//                   key={l.to}
//                   to={l.to}
//                   end={l.to === "/"}
//                   className={({ isActive }) =>
//                     cn("rounded-xl px-3 py-3 text-base font-medium", isActive ? "bg-brand-50 text-brand-600" : "text-ink-soft hover:bg-surface-alt")
//                   }
//                 >
//                   {t(l.key)}
//                 </NavLink>
//               ))}
//               <div className="mt-3 flex items-center gap-3">
//                 <Button to="/login" variant="outline" className="flex-1">
//                   {t("nav.login")}
//                 </Button>
//                 <Button to="/register" variant="cta" className="flex-1">
//                   {t("nav.start")}
//                 </Button>
//               </div>
//               <button
//                 type="button"
//                 onClick={toggleLanguage}
//                 className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-ink-soft hover:bg-surface-alt"
//               >
//                 <Globe className="h-4 w-4" aria-hidden="true" />
//                 {lang === "en" ? "اردو" : "English"}
//               </button>
//             </Container>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </header>
//   );
// }





import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  ChevronDown,
  Globe,
  Menu,
  X,
  LayoutGrid,
  CloudSun,
  Stethoscope,
  BookOpen,
  Info,
  Mail,
  LogIn,
  ArrowRight,
} from "lucide-react";

import Logo from "../brand/Logo";
import Container from "./Container";
import { useLanguage } from "../../context/LanguageContext";
import { cn } from "../../utils/cn";

export default function Navbar() {
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileAccordion, setMobileAccordion] = useState(null);

  const navRef = useRef(null);

  const translate = useCallback(
    (key, fallback) => {
      const value = t(key);
      return value === key ? fallback : value;
    },
    [t]
  );

  // Discover dropdown links
  const discoverItems = [
    {
      label: translate("nav.mandi", "Mandi Prices"),
      path: "/mandi-prices",
      icon: LayoutGrid,
    },
    {
      label: translate("nav.weather", "Weather"),
      path: "/weather",
      icon: CloudSun,
    },
    {
      label: translate("nav.disease", "Disease Detection"),
      path: "/disease-detection",
      icon: Stethoscope,
    },
  ];

  // Company dropdown links
  const companyItems = [
    {
      label: translate("nav.how", "How It Works"),
      path: "/how-it-works",
      icon: BookOpen,
    },
    {
      label: translate("nav.about", "About Us"),
      path: "/about",
      icon: Info,
    },
    {
      label: translate("nav.contact", "Contact"),
      path: "/contact",
      icon: Mail,
    },
  ];

  // Close all menus
  const closeMenus = useCallback(() => {
    setActiveDropdown(null);
    setMobileOpen(false);
    setMobileAccordion(null);
  }, []);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);

      if (window.scrollY > 80) {
        setActiveDropdown(null);
      }
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menus after route changes
  useEffect(() => {
    closeMenus();
  }, [location.pathname, closeMenus]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!navRef.current) return;

      // Close everything if clicked outside navbar
      if (!navRef.current.contains(event.target)) {
        closeMenus();
        return;
      }

      // Close desktop dropdown if clicked elsewhere
      // inside navbar but outside dropdown area
      if (!event.target.closest("[data-nav-dropdown]")) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [closeMenus]);

  // Close menus with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenus();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [closeMenus]);

  // Active dropdown group
  const isActiveGroup = (items) =>
    items.some((item) => location.pathname === item.path);

  // Common navigation link styling
 
const navLinkClass = ({ isActive }) =>
  cn(
    "relative flex items-center rounded-md px-3 py-2 text-[14px] font-medium transition-colors duration-200",
    isActive
      ? "text-emerald-700"
      : "text-slate-700 hover:text-emerald-700"
  );


  // Desktop dropdown
  
const renderDropdown = (title, items, id, active) => {
  const isOpen = activeDropdown === id;

  return (
    <div className="relative" data-nav-dropdown>
      <button
        type="button"
        onClick={() =>
          setActiveDropdown(isOpen ? null : id)
        }
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={cn(
          "flex items-center gap-1.5 rounded-md px-3 py-2 text-[14px] font-medium transition-colors duration-200",
          active || isOpen
            ? "text-emerald-700"
            : "text-slate-700 hover:text-emerald-700"
        )}
      >
        {title}

        <ChevronDown
          size={15}
          className={cn(
            "transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-full z-[100] mt-2 w-[460px] max-w-[90vw] -translate-x-1/2 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10"
          >
            {/* Dropdown Heading */}
            <div className="mb-3 border-b border-slate-100 pb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {title}
              </p>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const selected =
                  location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeMenus}
                    className={cn(
                      "group flex min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2.5 transition-colors duration-200",
                      selected
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-emerald-700"
                    )}
                  >
                    <Icon
                      size={17}
                      className="shrink-0 text-emerald-700"
                    />

                    <span className="text-[13px] font-medium">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

  // Mobile dropdown groups
  const renderMobileGroup = (title, items, id) => (
    <div className="border-b border-slate-100">
      <button
        type="button"
        onClick={() =>
          setMobileAccordion(
            mobileAccordion === id ? null : id
          )
        }
        aria-expanded={mobileAccordion === id}
        className="flex w-full items-center justify-between py-3.5 text-left text-sm font-semibold text-slate-700 transition hover:text-emerald-700"
      >
        {title}

        <ChevronDown
          size={17}
          className={cn(
            "transition-transform duration-200",
            mobileAccordion === id && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {mobileAccordion === id && (
          <motion.div
            initial={{
              height: 0,
              opacity: 0,
            }}
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-1 pb-3 pl-2">
              {items.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeMenus}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      location.pathname === item.path
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <header
      ref={navRef}
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/70 bg-white/95 shadow-sm backdrop-blur-xl"
          : "border-b border-slate-100 bg-white"
      )}
    >
      <Container>
        <nav className="flex h-[72px] items-center justify-between gap-4">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenus}
            className="shrink-0 transition-transform duration-200 hover:scale-[1.02]"
          >
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 lg:flex">

            <NavLink
              to="/"
              end
              className={navLinkClass}
            >
              {t("nav.home")}
            </NavLink>

            <NavLink
              to="/marketplace"
              className={navLinkClass}
            >
              {t("nav.marketplace")}
            </NavLink>

            {renderDropdown(
              "Discover",
              discoverItems,
              "discover",
              isActiveGroup(discoverItems)
            )}

            {renderDropdown(
              "Company",
              companyItems,
              "company",
              isActiveGroup(companyItems)
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2 lg:flex">

            {/* Language */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="flex items-center gap-2 rounded-full px-3 py-2.5 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-emerald-700"
            >
              <Globe size={17} />

              {lang === "en" ? "اردو" : "English"}
            </button>

            {/* Login */}
            <Link
              to="/login"
              className="rounded-full px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-emerald-700"
            >
              {t("nav.login")}
            </Link>

            {/* Get Started */}
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-[13px] font-bold text-white shadow-md shadow-emerald-600/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-700/20"
            >
              {t("nav.start")}

              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-2 lg:hidden">

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex h-10 items-center gap-1.5 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50"
            >
              <Globe size={16} />

              {lang === "en" ? "اردو" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={
                mobileOpen
                  ? t("nav.close")
                  : t("nav.menu")
              }
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              {mobileOpen ? (
                <X size={21} />
              ) : (
                <Menu size={21} />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{
                opacity: 0,
                height: 0,
              }}
              animate={{
                opacity: 1,
                height: "auto",
              }}
              exit={{
                opacity: 0,
                height: 0,
              }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-slate-100 lg:hidden"
            >
              <div className="max-h-[calc(100vh-85px)] overflow-y-auto py-3">

                <NavLink
                  to="/"
                  end
                  onClick={closeMenus}
                  className={navLinkClass}
                >
                  {t("nav.home")}
                </NavLink>

                <NavLink
                  to="/marketplace"
                  onClick={closeMenus}
                  className={navLinkClass}
                >
                  {t("nav.marketplace")}
                </NavLink>

                {renderMobileGroup(
                  "Discover",
                  discoverItems,
                  "discover"
                )}

                {renderMobileGroup(
                  "Company",
                  companyItems,
                  "company"
                )}

                {/* Mobile Buttons */}
                <div className="flex flex-col gap-2.5 pt-4">

                  <Link
                    to="/login"
                    onClick={closeMenus}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <LogIn size={17} />

                    {t("nav.login")}
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenus}
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/15 transition hover:bg-emerald-700"
                  >
                    {t("nav.start")}

                    <ArrowRight size={17} />
                  </Link>

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </header>
  );
}
