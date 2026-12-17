export const THREAD_COLORS = [
  { name: "Red", hex: "#d32f2f" },
  { name: "Green", hex: "#2e7d32" },
  { name: "Blue", hex: "#1565c0" },
  { name: "Pink", hex: "#ec407a" },
  { name: "Kesariyaa", hex: "#ff9933" },
  { name: "Yellow", hex: "#fdd835" },
  { name: "Maroon", hex: "#800000" },
  { name: "Purple", hex: "#7b1fa2" },
  { name: "Brown", hex: "#6d4c41" },
  { name: "White", hex: "#ffffff" },
  { name: "Orange", hex: "#fb8c00" },
];

export const colorHex = (name) =>
  THREAD_COLORS.find((c) => c.name === name)?.hex || "#cccccc";

export const HOLDING_LABEL = {
  LEFT: "Left Handed Flute",
  RIGHT: "Right Handed Flute",
};
export const FLUTE_TYPE_LABEL = {
  NATURAL_KNOT_BAMBOO: "With Natural Knot Bamboo",
  ARTIFICIAL_CORK: "Artificial Cork Flute",
};
export const THREAD_LABEL = {
  DEFAULT: "Default Color",
  NONE: "Without Thread",
};

export const emptyOptions = {
  holding_style: "",
  thread_option: "",
  thread_color1: "",
  thread_color2: "",
  flute_type: "",
  engrave_text: "",
};

export const optionsFrom = (o) => ({
  holding_style: o.holding_style || "",
  thread_option: o.thread_option || "",
  thread_color1: o.thread_color1 || "",
  thread_color2: o.thread_color2 || "",
  flute_type: o.flute_type || "",
  engrave_text: o.engrave_text || "",
});

// Returns a message for the first problem, or '' when everything is fine
export const optionsProblem = (o, types = []) => {
  if (!o.holding_style) return "Please select the Holding Style.";
  if (!o.thread_option)
    return "Please select the Thread Color Combination on the flute.";
  if (o.thread_option === "CUSTOM") {
    if (!o.thread_color1 || !o.thread_color2)
      return "Please select both thread colours.";
    if (o.thread_color1 === o.thread_color2)
      return "Please select two different thread colours.";
  }
  if (types.length > 1 && !o.flute_type)
    return "Please select the Flute Type (this seller offers both types).";
  const eng = (o.engrave_text || "").trim();
  if (eng.length > 15)
    return "The engraving name can have a maximum of 15 characters.";
  if (eng && !/^[A-Za-z0-9 .\-']+$/.test(eng))
    return "The engraving name can have letters, numbers, space, dot, hyphen and apostrophe only.";
  return "";
};

// What is sent to the server
export const optionsPayload = (o, types = []) => {
  const p = {
    holding_style: o.holding_style,
    thread_option: o.thread_option,
    flute_type: o.flute_type || (types.length === 1 ? types[0] : ""),
    engrave_text: (o.engrave_text || "").trim(),
  };
  if (o.thread_option === "CUSTOM") {
    p.thread_color1 = o.thread_color1;
    p.thread_color2 = o.thread_color2;
  }
  return p;
};

// One line of text: "Left Handed Flute · Thread: Red + Blue · With Natural Knot Bamboo · Engraving: "RAVI""
export const optionsText = (i) =>
  [
    HOLDING_LABEL[i.holding_style],
    i.thread_option === "CUSTOM"
      ? `Thread: ${i.thread_color1} + ${i.thread_color2}`
      : i.thread_option && `Thread: ${THREAD_LABEL[i.thread_option]}`,
    FLUTE_TYPE_LABEL[i.flute_type],
    i.holding_style &&
      (i.engrave_text ? `Engraving: "${i.engrave_text}"` : "No engraving"),
  ]
    .filter(Boolean)
    .join(" · ");
