"use client";

import Link from "next/link";
import { AppHeader } from "@/components/ui/app-header";
import { useAppearance } from "@/components/ui/appearance";
import { Icon } from "@/components/ui/icon";
import { examples } from "@/lib/logic/examples";

const operators = [
  ["NOT", "A', A′, !A, ~A, ¬A, A̅"],
  ["AND", "AB, A.B, A*B, A·B, A ∧ B, A & B, A AND B"],
  ["OR", "A+B, A ∨ B, A | B, A OR B"],
  ["XOR", "A ⊕ B, A ^ B, A XOR B"],
  ["NAND", "A ⊼ B, A ↑ B, A NAND B"],
  ["NOR", "A ⊽ B, A ↓ B, A NOR B"],
  ["XNOR", "A ⊙ B, A XNOR B"],
];

const guide = {
  id: {
    title: "Panduan Logic Gates Maker", intro: "Pelajari cara menulis fungsi Boolean, membaca diagram, dan menggunakan hasilnya.",
    syntax: "Sintaks ekspresi", rules: "Gunakan satu huruf A–Z per variabel. Huruf kecil diterima dan konstanta 0 serta 1 bisa dipakai. Nama keluaran dapat ditulis di awal, misalnya Z = AB. Nama bawaan adalah Q.",
    operator: "Operasi", alias: "Notasi yang diterima", precedence: "Urutan operasi dari tertinggi ke terendah adalah NOT, AND/NAND, XOR/XNOR, lalu OR/NOR. Gunakan (), [], atau {} untuk mengelompokkan operasi. Perkalian implisit berlaku pada AB, A(B+C), dan (A+B)(C+D).",
    maximum: "Satu ekspresi dapat memuat maksimal 200 karakter, 8 variabel unik, dan 50 gerbang. Operator yang ditulis dengan kata perlu dipisahkan dari variabel.",
    workflow: "Menggunakan ruang kerja", workflowSteps: [
      "Ketik fungsi atau pilih Latihan dari menu Contoh. Diagram berubah otomatis setelah ekspresi valid.",
      "Gunakan tombol zoom, roda tetikus, atau gestur cubit untuk memperbesar diagram. Seret diagram untuk menggesernya.",
      "Buka Tabel untuk melihat kombinasi input. Pilih Langkah untuk menelusuri pembentukan gerbang, lalu pilih gerbang di diagram atau pada daftar langkah untuk menyorotnya.",
      "Ubah notasi tampilan atau pengaturan gerbang melalui Opsi diagram. Secara bawaan, (A+B)' digambar dengan OR dan NOT.",
      "Unduh SVG atau PNG, atur skala dan latar di Pengaturan ekspor, atau pilih Bagikan untuk menyalin tautan beserta opsi diagram.",
    ],
    exercises: "Contoh dari materi kuliah", privacy: "Privasi dan tautan", privacyText: "Konversi fungsi dan ekspor gambar berjalan di peramban. Tautan berbagi memuat fungsi beserta opsi pada URL. Saat tautan dibuka, alamat tersebut dapat dipakai untuk membuat pratinjau sosial.",
  },
  en: {
    title: "Logic Gates Maker Guide", intro: "Learn to write Boolean expressions, read the circuit, and use the results.",
    syntax: "Expression syntax", rules: "Use one letter A–Z per variable. Lowercase letters and the constants 0 and 1 are supported. You can name the output at the start, for example Z = AB. The default output name is Q.",
    operator: "Operation", alias: "Accepted notation", precedence: "Precedence from highest to lowest is NOT, AND/NAND, XOR/XNOR, then OR/NOR. Use (), [], or {} to group operations. Implicit AND works in AB, A(B+C), and (A+B)(C+D).",
    maximum: "Each expression supports up to 200 characters, 8 distinct variables, and 50 gates. Keep word operators separate from variable names.",
    workflow: "Using the workbench", workflowSteps: [
      "Type an expression or pick an exercise from Examples. The circuit updates when the expression is valid.",
      "Use the zoom buttons, scroll wheel, or pinch gesture to zoom. Drag the diagram to pan.",
      "Open Table to see the input combinations. Open Steps to follow the gate construction, and select a gate in the list or diagram to highlight it.",
      "Adjust the display notation or gate settings using Diagram options. By default, (A+B)' uses an OR gate followed by NOT.",
      "Download SVG or PNG, adjust scale and background in Export settings, or select Share to copy a link with the diagram options.",
    ],
    exercises: "Examples from the lecture", privacy: "Privacy and sharing", privacyText: "Expression conversion and exporting run in your browser. Share links include the expression and options in the URL. Opening the link can generate a social preview from that URL.",
  },
};

export function Guide() {
  const { t, language } = useAppearance();
  const text = guide[language];

  return (
    <>
      <AppHeader current="guide" />
      <main className="page-width guide" id="main-content">
        <Link href="/" className="guide-return"><Icon name="arrowLeft" />{t.workspace}</Link>
        <div className="page-intro"><h1>{text.title}</h1><p>{text.intro}</p></div>
        <div className="guide-grid">
          <section className="card guide-card">
            <h2>{text.syntax}</h2><p>{text.rules}</p>
            <div className="guide-operators" tabIndex={0} role="region" aria-label={text.syntax}>
              <table><thead><tr><th scope="col">{text.operator}</th><th scope="col">{text.alias}</th></tr></thead>
                <tbody>{operators.map(([name, notation]) => <tr key={name}><th scope="row">{name}</th><td><code>{notation}</code></td></tr>)}</tbody>
              </table>
            </div>
            <p className="mt-3">{text.precedence}</p><p className="mt-2">{text.maximum}</p>
          </section>
          <section className="card guide-card"><h2>{text.workflow}</h2><ol>{text.workflowSteps.map((step) => <li key={step}>{step}</li>)}</ol></section>
          <section className="card guide-card"><h2>{text.exercises}</h2>
            <div className="guide-examples">{examples.map((example) => (
              <Link key={example.number} href={{ pathname: "/", query: { f: example.source } }} prefetch={false}>
                <span>{t.example} {example.number}</span><code>{example.source}</code><Icon name="arrowRight" />
              </Link>
            ))}</div>
          </section>
          <section className="card guide-card"><h2>{text.privacy}</h2><p>{text.privacyText}</p></section>
        </div>
      </main>
    </>
  );
}
