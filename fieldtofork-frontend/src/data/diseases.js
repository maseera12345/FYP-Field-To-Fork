// Disease knowledge base used to explain a prediction (symptoms, treatment, prevention).
// General guidance only: always follow product labels and local agriculture extension advice.

export const SUPPORTED_CROPS = ["Tomato", "Potato", "Wheat", "Rice", "Cotton", "Maize"];

const D = (crop, id, name, severity, cause, symptoms, organic, chemical, prevention) => ({
  id: `${crop.toLowerCase()}-${id}`, crop, name, severity, cause, symptoms, organic, chemical, prevention,
});

const diseases = [
  D("Tomato", "early-blight", "Early blight", "Moderate",
    "A fungus (Alternaria solani) that survives on crop residue and spreads in warm, humid weather.",
    ["Dark brown spots with ring patterns on older, lower leaves", "Yellow patches around the spots", "Leaves dry up and drop, exposing fruit to sunburn"],
    ["Remove and destroy infected lower leaves", "Spray neem oil or a copper-based product as directed", "Mulch around plants to stop soil splash"],
    ["Use a protectant fungicide (for example chlorothalonil or mancozeb based) following the label dose and interval", "Rotate fungicide groups to reduce resistance"],
    ["Rotate crops for 2 to 3 years", "Water at the base, avoid wetting leaves", "Give plants space for airflow", "Choose tolerant varieties"]),
  D("Tomato", "late-blight", "Late blight", "Severe",
    "An oomycete (Phytophthora infestans) that spreads very fast in cool, wet, humid conditions.",
    ["Large, water-soaked grey-green patches on leaves", "White fuzzy growth under leaves in humid mornings", "Firm brown patches on fruit"],
    ["Remove and bury infected plants right away", "Do not compost infected material", "Improve airflow and avoid overhead watering"],
    ["Apply a recommended fungicide for late blight (label dose, short interval in wet weather)", "Ask your extension officer about locally approved products"],
    ["Plant healthy, certified seedlings", "Avoid planting near infected potato fields", "Irrigate in the morning so leaves dry quickly"]),
  D("Tomato", "leaf-curl", "Leaf curl virus", "Severe",
    "A virus spread by whiteflies. There is no cure once a plant is infected.",
    ["Leaves curl upward and become thick and leathery", "Stunted plants with yellow leaf edges", "Few or no fruits"],
    ["Remove and destroy infected plants early", "Use yellow sticky traps to catch whiteflies", "Spray neem-based products against whiteflies"],
    ["Control whiteflies with an insecticide recommended for your area (follow the label)", "There is no chemical cure for the virus itself"],
    ["Use virus-tolerant varieties", "Cover nurseries with insect-proof net", "Keep weeds down: they host whiteflies"]),

  D("Potato", "late-blight", "Late blight", "Severe",
    "An oomycete (Phytophthora infestans) that thrives in cool, wet weather and can destroy a field in days.",
    ["Dark, water-soaked patches on leaves that spread quickly", "White growth on the underside in humid weather", "Brown, dry rot on tubers"],
    ["Remove and bury infected plants", "Cut vines before harvesting infected fields to protect tubers", "Do not store tubers from infected plants"],
    ["Apply a recommended fungicide such as a mancozeb or metalaxyl based product, following the label", "Repeat at the label interval during wet spells"],
    ["Use certified disease-free seed tubers", "Hill soil well around plants", "Avoid evening irrigation"]),
  D("Potato", "early-blight", "Early blight", "Moderate",
    "A fungus (Alternaria solani) that attacks stressed plants and older leaves.",
    ["Dark spots with target-like rings on older leaves", "Leaves yellow and fall early", "Smaller tubers at harvest"],
    ["Remove badly infected leaves", "Keep plants well fed and watered to reduce stress", "Copper-based sprays as directed"],
    ["Protectant fungicide following the label dose and interval"],
    ["Rotate crops", "Balanced fertiliser, avoid water stress", "Destroy crop residue after harvest"]),

  D("Wheat", "leaf-rust", "Leaf rust", "Moderate",
    "A fungus (Puccinia triticina) spread by wind-blown spores in mild, humid weather.",
    ["Small orange-brown pustules scattered on leaf surfaces", "Pustules rub off as orange powder", "Leaves dry early, grain fills poorly"],
    ["Scout the field every 3 to 4 days", "Avoid excess nitrogen that makes plants lush"],
    ["If infection rises, apply a registered triazole fungicide (for example propiconazole or tebuconazole) following the label"],
    ["Grow rust-resistant varieties", "Sow on time: late crops are hit harder", "Remove volunteer wheat plants"]),
  D("Wheat", "yellow-rust", "Yellow (stripe) rust", "Severe",
    "A fungus (Puccinia striiformis) that spreads in cool, humid weather and can cause heavy yield loss.",
    ["Yellow stripes of powdery pustules along the leaf veins", "Leaves turn yellow and dry from the tip", "Patches of infected plants in the field"],
    ["Report early outbreaks to your extension officer", "Avoid moving through wet infected crop and then clean fields"],
    ["Apply a registered fungicide at the first signs, following the label and local advice"],
    ["Choose resistant varieties recommended for your zone", "Do not rely on a single variety across the whole farm", "Monitor from early tillering in cool, damp weather"]),

  D("Rice", "blast", "Rice blast", "Severe",
    "A fungus (Magnaporthe oryzae) favoured by high humidity, cool nights and heavy nitrogen.",
    ["Diamond-shaped spots with grey centres and brown edges", "Broken necks or white, empty panicles", "Seedlings can die in nurseries"],
    ["Drain and avoid excess nitrogen", "Remove infected stubble and weeds", "Use clean seed"],
    ["Apply a registered blast fungicide (for example tricyclazole based) following the label"],
    ["Choose resistant varieties", "Split nitrogen into smaller doses", "Treat seed before sowing"]),
  D("Rice", "brown-spot", "Brown spot", "Moderate",
    "A fungus (Bipolaris oryzae), common in poor, nutrient-deficient soils.",
    ["Oval brown spots with yellow halos on leaves", "Spotted grains with poor quality", "Weak, patchy crop"],
    ["Correct nutrient deficiencies (especially potassium)", "Use clean seed and remove infected residue"],
    ["Protectant fungicide following the label if infection is heavy"],
    ["Balanced fertilisation", "Avoid water stress", "Treat seed before sowing"]),

  D("Cotton", "leaf-curl", "Cotton leaf curl disease", "Severe",
    "A virus complex spread by whiteflies. It is one of the major cotton problems in Pakistan and cannot be cured once infected.",
    ["Upward or downward curling of leaves with thickened veins", "Small leaf-like growths under the leaf", "Stunted plants and fewer bolls"],
    ["Remove and destroy infected young plants early", "Use sticky traps and encourage natural enemies of whitefly"],
    ["Manage whiteflies with insecticides recommended by your extension service (follow the label and rotate groups)"],
    ["Plant tolerant varieties", "Sow on time", "Control weeds and nearby host crops", "Avoid late-season overlap with other hosts"]),

  D("Maize", "leaf-blight", "Northern leaf blight", "Moderate",
    "A fungus (Exserohilum turcicum) that spreads in moist, moderate temperatures.",
    ["Long, cigar-shaped grey-green or tan lesions on leaves", "Lesions join and burn large areas of leaf", "Reduced grain filling"],
    ["Remove infected residue after harvest", "Avoid dense planting"],
    ["Apply a registered fungicide at early tasselling if disease is rising, following the label"],
    ["Use resistant hybrids", "Rotate with non-cereal crops", "Plough under crop residue"]),
];

// Every supported crop also gets a "healthy" outcome.
const healthy = SUPPORTED_CROPS.map((crop) => ({
  id: `${crop.toLowerCase()}-healthy`, crop, name: "Healthy leaf", severity: "None",
  cause: "No visible sign of disease was found in this image.",
  symptoms: ["Even green colour", "No spots, stripes or curling", "Normal leaf shape and texture"],
  organic: ["No treatment needed"], chemical: ["No treatment needed"],
  prevention: ["Keep scouting every few days", "Water at the base and avoid long leaf wetness", "Feed the crop with a balanced fertiliser", "Remove weeds and crop residue"],
}));

export const DISEASES = [...diseases, ...healthy];
export const getDisease = (id) => DISEASES.find((d) => d.id === id);
