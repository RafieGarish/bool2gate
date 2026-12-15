import type { LogicIssue } from "./logic/errors";
import { limits } from "./logic/types";

export type Locale = "id" | "en";

export const copy = {
  id: {
    workspace: "Ruang Kerja", guide: "Panduan", share: "Bagikan", language: "Bahasa", skip: "Langsung ke konten",
    light: "Gunakan tema terang", dark: "Gunakan tema gelap",
    intro: "Ubah fungsi Boolean menjadi diagram gerbang logika dan tabel kebenaran secara langsung.",
    editor: "Fungsi Logika", inputLabel: "Ekspresi Boolean", examples: "Contoh", example: "Latihan", notation: "Notasi", clear: "Bersihkan",
    boolean: "Boolean", logic: "Proposisional", overbar: "Garis atas", symbols: "Keyboard simbol",
    valid: "Ekspresi valid", editing: "Memeriksa ekspresi…", inputLimit: `Maks. ${limits.characters} karakter`,
    inputPlaceholder: "Misalnya Q = A(B'C' + BC)", inputPosition: "Sorot posisi kesalahan",
    variable: (count: number) => `${count} variabel`, gate: (count: number) => `${count} gerbang`,
    combination: (count: number) => `${count} kombinasi`,
    diagram: "Diagram Rangkaian", diagramFor: "Diagram gerbang untuk", options: "Opsi diagram",
    shareNot: "Bagikan NOT per variabel", shareNotHelp: "Pakai ulang satu gerbang NOT untuk variabel yang sama.",
    twoInputs: "Maksimal 2 input", twoInputsHelp: "Susun gerbang bertingkat bila ada lebih dari dua input.",
    labels: "Tampilkan label gerbang", labelsHelp: "Tampilkan ID G1, G2, dan seterusnya pada diagram.",
    merge: "Gabungkan menjadi NAND/NOR", mergeHelp: "Gabungkan AND atau OR dengan NOT setelahnya.",
    emptyTitle: "Mulai dari fungsi logika", emptyText: "Ketik ekspresi di atas atau pilih salah satu contoh.",
    stale: "Diagram terakhir yang valid", zoomIn: "Perbesar", zoomOut: "Perkecil", fit: "Sesuaikan ke kanvas",
    pan: "Seret kanvas untuk menggeser", panKeyboard: "Gunakan tombol panah untuk menggeser, + atau − untuk zoom, dan 0 untuk menyesuaikan ke kanvas.",
    input: "Masukan", output: "Keluaran", junction: "Titik sambung",
    downloadSvg: "Unduh SVG", downloadPng: "Unduh PNG", copyImage: "Salin gambar", export: "Ekspor diagram",
    exportOptions: "Pengaturan ekspor", background: "Latar", white: "Putih", transparent: "Transparan", scale: "Skala PNG",
    analysis: "Analisis", truth: "Tabel", steps: "Langkah", parts: "Komponen", settings: "Opsi", truthTitle: "Tabel Kebenaran",
    tablesHelp: "Tabel muncul saat ekspresi valid.", truthScroll: "Kombinasi masukan dan keluaran", outputOne: "Keluaran 1",
    csv: "Salin CSV", plain: "Salin teks", showIntermediate: "Tampilkan keluaran tiap gerbang", tableOptions: "Opsi tabel",
    stepsTitle: "Langkah Pemecahan", explicit: "Kelompokkan operasi", required: "Hitung gerbang yang dibutuhkan",
    assemble: "Susun dari dalam ke luar", direct: "Sambungkan langsung ke keluaran.",
    partsTitle: "Daftar Komponen", partsType: "Gerbang", partsCount: "Jumlah", partsInputs: "Input", partsChip: "IC (2 input*)",
    partsNote: "* Nomor IC merujuk pada gerbang 2 input, kecuali NOT yang memiliki 1 input. Gunakan opsi maksimal 2 input untuk menyesuaikan diagram.",
    clipboardError: "Akses papan klip gagal.", exportError: "Gambar gagal dibuat.", doneDownload: "Unduhan dimulai.",
    copiedLink: "Tautan disalin.", copiedImage: "Gambar disalin.", copiedCsv: "CSV disalin.", copiedText: "Tabel disalin.",
    shareTitle: "Bagikan rangkaian", shareHint: "Tautan ini menyimpan fungsi dan opsi diagram.", copyLink: "Salin tautan",
    sharingDisabled: "Masukkan ekspresi yang valid untuk membagikan diagram.",
  },
  en: {
    workspace: "Workbench", guide: "Guide", share: "Share", language: "Language", skip: "Skip to content",
    light: "Use light theme", dark: "Use dark theme",
    intro: "Turn Boolean expressions into logic gate diagrams and truth tables as you type.",
    editor: "Logic Expression", inputLabel: "Boolean expression", examples: "Examples", example: "Exercise", notation: "Notation", clear: "Clear",
    boolean: "Boolean", logic: "Propositional", overbar: "Overbar", symbols: "Symbol keyboard",
    valid: "Valid expression", editing: "Checking expression…", inputLimit: `${limits.characters} characters max`,
    inputPlaceholder: "For example, Q = A(B'C' + BC)", inputPosition: "Select the error in the editor",
    variable: (count: number) => `${count} ${count === 1 ? "variable" : "variables"}`, gate: (count: number) => `${count} ${count === 1 ? "gate" : "gates"}`,
    combination: (count: number) => `${count} ${count === 1 ? "combination" : "combinations"}`,
    diagram: "Circuit Diagram", diagramFor: "Logic gate diagram for", options: "Diagram options",
    shareNot: "Share NOT per variable", shareNotHelp: "Reuse a single NOT gate for the same variable.",
    twoInputs: "Maximum 2 inputs", twoInputsHelp: "Cascade gates when an operation has more than two inputs.",
    labels: "Show gate labels", labelsHelp: "Show gate IDs such as G1 and G2 in the diagram.",
    merge: "Combine into NAND/NOR", mergeHelp: "Combine AND or OR with a NOT that follows it.",
    emptyTitle: "Start with a logic expression", emptyText: "Type an expression above or choose an example.",
    stale: "Last valid diagram", zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "Fit to canvas",
    pan: "Drag the canvas to pan", panKeyboard: "Use arrow keys to pan, + or − to zoom, and 0 to fit the diagram.",
    input: "Input", output: "Output", junction: "Junction",
    downloadSvg: "Download SVG", downloadPng: "Download PNG", copyImage: "Copy image", export: "Export diagram",
    exportOptions: "Export settings", background: "Background", white: "White", transparent: "Transparent", scale: "PNG scale",
    analysis: "Analysis", truth: "Table", steps: "Steps", parts: "Components", settings: "Options", truthTitle: "Truth Table",
    tablesHelp: "The table appears when the expression is valid.", truthScroll: "Input and output combinations", outputOne: "Output 1",
    csv: "Copy CSV", plain: "Copy text", showIntermediate: "Show each gate's output", tableOptions: "Table options",
    stepsTitle: "Expression Breakdown", explicit: "Group the operations", required: "Count the gates", assemble: "Build from the inside out",
    direct: "Connect directly to the output.",
    partsTitle: "Parts List", partsType: "Gate", partsCount: "Quantity", partsInputs: "Inputs", partsChip: "IC (2-input*)",
    partsNote: "* IC numbers refer to 2-input gates, except 1-input NOT. Set the diagram to a maximum of 2 inputs to match these ICs.",
    clipboardError: "Clipboard access failed.", exportError: "Could not create the image.", doneDownload: "Download started.",
    copiedLink: "Link copied.", copiedImage: "Image copied.", copiedCsv: "CSV copied.", copiedText: "Table copied.",
    shareTitle: "Share circuit", shareHint: "This link includes the expression and diagram options.", copyLink: "Copy link",
    sharingDisabled: "Enter a valid expression to share the diagram.",
  },
};

export function issueMessage(issue: LogicIssue, locale: Locale) {
  const { code, start, token, expected } = issue;
  const position = start + 1;
  if (locale === "en") {
    switch (code) {
      case "character": return `Unknown character “${token}”.`;
      case "length": return `The expression is longer than ${limits.characters} characters.`;
      case "variables": return `Use at most ${limits.variables} different variables.`;
      case "gates": return `The circuit would exceed ${limits.gates} gates.`;
      case "assignment": return "Use one letter before ‘=’ at the start, for example Q = A + B.";
      case "consecutive": return `Operator “${token}” at position ${position} needs a left operand.`;
      case "open": return `The bracket at position ${position} is missing a closing bracket.`;
      case "close": return `Unexpected closing bracket “${token}” at position ${position}.`;
      case "mismatch": return `Expected “${expected}” at position ${position}, found “${token}”.`;
      case "emptyGroup": return "Enter an expression inside the brackets.";
      case "end": return token ? `Enter an operand after “${token}”.` : "Enter an expression.";
      case "operand": return `Expected an operand at position ${position} before “${token}”.`;
      case "internal": return "The diagram and expression could not be matched.";
    }
  }
  switch (code) {
    case "character": return `Karakter “${token}” tidak dikenal.`;
    case "length": return `Ekspresi melebihi ${limits.characters} karakter.`;
    case "variables": return `Gunakan maksimal ${limits.variables} variabel unik.`;
    case "gates": return `Rangkaian akan melebihi ${limits.gates} gerbang.`;
    case "assignment": return "Gunakan satu huruf sebelum ‘=’ di awal, misalnya Q = A + B.";
    case "consecutive": return `Operator “${token}” tidak boleh berurutan (posisi ${position}).`;
    case "open": return `Kurung buka pada posisi ${position} belum ditutup.`;
    case "close": return `Kurung tutup “${token}” pada posisi ${position} tidak memiliki pasangan.`;
    case "mismatch": return `Posisi ${position} seharusnya berisi “${expected}”, ditemukan “${token}”.`;
    case "emptyGroup": return "Isi kurung dengan sebuah ekspresi.";
    case "end": return token ? `Ekspresi berakhir tanpa operand setelah “${token}”.` : "Masukkan sebuah ekspresi.";
    case "operand": return `Operand diperlukan pada posisi ${position} sebelum “${token}”.`;
    case "internal": return "Diagram dan ekspresi belum dapat dicocokkan.";
  }
}
