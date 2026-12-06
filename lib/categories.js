// Issue categories: base severity (b) and keywords (k) used by the rules engine
exports.CATS = {
  pothole: { b: 55, k: ["pothole", "crack", "road", "hole", "asphalt", "pit"] },
  garbage: { b: 40, k: ["garbage", "trash", "waste", "dump", "litter", "smell", "bin"] },
  light:   { b: 45, k: ["light", "lamp", "bulb", "pole", "wire", "dark"] },
  water:   { b: 60, k: ["water", "leak", "pipe", "burst", "tap"] },
  drain:   { b: 58, k: ["drain", "sewer", "overflow", "manhole", "clog", "flood"] }
};

const HK = { pothole:["gadda","gaddha","khadda","गड्ढा","खड्डा"], garbage:["kachra","kachara","कचरा"], light:["batti","bijli","बत्ती","दिवा"], water:["pani","paani","पानी","पाणी"], drain:["naali","nali","gutter","नाली","गटार"] };
for (const k in HK) exports.CATS[k].k.push(...HK[k]);
