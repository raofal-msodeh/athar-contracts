/**
 * Design contract: Evidence Lab uses an editorial console surface—warm paper, charcoal text,
 * forest-green verification, copper review states, and a visible vertical trace.
 */
import { useMemo, useState } from "react";
import { Check, Clipboard, Copy, RefreshCcw, ShieldAlert, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { SAMPLE_FIXTURE, evaluateFixture, normalizeWithTrace, policyRules, renderMarkdown, type PolicyName } from "../../../shared/athar";

const policyNotes: Record<PolicyName, { ar: string; detail: string }> = {
  strict: { ar: "صارم", detail: "مسافة وNFC فقط؛ لا يطوي الحروف." },
  "search-safe": { ar: "بحث آمن", detail: "يطوي تشكيلًا وألفًا ومقصورةً، ويحفظ ة/ه." },
  discovery: { ar: "استكشاف", detail: "يوّسع المطابقة للاكتشاف؛ يشمل طي ة/ه." },
};

const StatusMark = ({ pass }: { pass: boolean }) => (
  <span className={`grid h-7 w-7 place-items-center rounded-full border ${pass ? "border-emerald-900/15 bg-emerald-900 text-[#F7F2E8]" : "border-[#A34F2C]/25 bg-[#F6E2D8] text-[#8C351A]"}`}>
    {pass ? <Check size={15} strokeWidth={2.7} /> : <X size={15} strokeWidth={2.7} />}
  </span>
);

export default function ContractLab() {
  const [policy, setPolicy] = useState<PolicyName>("search-safe");
  const [left, setLeft] = useState("مَدرسة");
  const [right, setRight] = useState("مدرسة");
  const [expected, setExpected] = useState(true);
  const [activeId, setActiveId] = useState("alef-variants-match");
  const report = useMemo(() => evaluateFixture(SAMPLE_FIXTURE), []);
  const probe = useMemo(() => {
    const leftTrace = normalizeWithTrace(left, policy);
    const rightTrace = normalizeWithTrace(right, policy);
    return { leftTrace, rightTrace, actual: leftTrace.normalized === rightTrace.normalized };
  }, [left, right, policy]);
  const active = report.results.find((result) => result.id === activeId) ?? report.results[0];

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(renderMarkdown(report));
      toast.success("تم نسخ تقرير Markdown المحلي.");
    } catch {
      toast.error("تعذّر النسخ من هذا المتصفح.");
    }
  };

  const resetProbe = () => {
    setPolicy("search-safe");
    setLeft("مَدرسة");
    setRight("مدرسة");
    setExpected(true);
  };

  return (
    <section id="lab" className="relative overflow-hidden bg-[#F2ECE0] py-18 md:py-24">
      <div className="absolute inset-0 opacity-[0.085]" style={{ backgroundImage: "url('/manus-storage/arabic-contracts-trace-texture_a7a15091.jpg')", backgroundSize: "cover", backgroundPosition: "center" }} />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-10 flex flex-col gap-5 border-b border-[#20312D]/15 pb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">مساحة إثبات حيّة / Live Evidence Lab</p>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-[#172421] md:text-5xl">جرّب العقد، ثم اقرأ الأثر.</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-[#52605A]">هذه الواجهة تشغّل المحرّك نفسه الذي يستخدمه CLI محليًا. لا يوجد رفع للنص أو استدعاء شبكة؛ كل نتيجة تعرض التحويل والقرار المتوقع.</p>
          </div>
          <div className="flex items-center gap-3 self-start rounded-full border border-[#0F5D4E]/15 bg-[#FAF7F0]/80 px-4 py-2 text-sm text-[#33504A] md:self-auto">
            <span className="h-2 w-2 rounded-full bg-[#0F5D4E]" />
            <span>offline-first · engine v1</span>
          </div>
        </div>

        <div className="grid gap-7 xl:grid-cols-[0.82fr_1.18fr]">
          <aside className="relative rounded-[1.5rem] border border-[#20312D]/12 bg-[#FAF7F0]/90 p-5 shadow-[0_18px_50px_rgba(37,47,42,0.08)] md:p-6">
            <div className="absolute bottom-6 left-0 top-6 w-px bg-gradient-to-b from-transparent via-[#0F5D4E]/60 to-transparent" />
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="eyebrow">مقارنة مخصّصة</p>
                <h3 className="mt-2 font-display text-2xl text-[#172421]">اختبر حدًّا لغويًا</h3>
              </div>
              <SlidersHorizontal className="mt-1 text-[#0F5D4E]" size={22} />
            </div>
            <div className="mt-7 space-y-5">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[#69736F]">سياسة المطابقة</span>
                <select value={policy} onChange={(event) => setPolicy(event.target.value as PolicyName)} className="w-full rounded-xl border border-[#20312D]/15 bg-white px-3 py-3 text-sm font-semibold text-[#20312D] outline-none transition focus:border-[#0F5D4E] focus:ring-4 focus:ring-[#0F5D4E]/10">
                  {Object.entries(policyNotes).map(([key, note]) => <option key={key} value={key}>{note.ar} — {key}</option>)}
                </select>
                <span className="mt-2 block text-xs leading-5 text-[#6D746F]">{policyNotes[policy].detail}</span>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[#69736F]">المدخل الأوّل</span>
                <textarea dir="rtl" value={left} onChange={(event) => setLeft(event.target.value)} className="min-h-[76px] w-full resize-none rounded-xl border border-[#20312D]/15 bg-white px-3 py-3 font-arabic text-lg text-[#172421] outline-none transition focus:border-[#0F5D4E] focus:ring-4 focus:ring-[#0F5D4E]/10" />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-[#69736F]">المدخل الثاني</span>
                <textarea dir="rtl" value={right} onChange={(event) => setRight(event.target.value)} className="min-h-[76px] w-full resize-none rounded-xl border border-[#20312D]/15 bg-white px-3 py-3 font-arabic text-lg text-[#172421] outline-none transition focus:border-[#0F5D4E] focus:ring-4 focus:ring-[#0F5D4E]/10" />
              </label>
              <div className="flex items-center justify-between rounded-xl bg-[#E8E2D6] px-3 py-3">
                <span className="text-sm font-medium text-[#40514B]">المتوقع: يتطابقان</span>
                <button type="button" onClick={() => setExpected((value) => !value)} className={`relative h-7 w-12 rounded-full transition ${expected ? "bg-[#0F5D4E]" : "bg-[#9A8573]"}`} aria-pressed={expected} aria-label="Toggle expected comparison">
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${expected ? "left-6" : "left-1"}`} />
                </button>
              </div>
            </div>
            <button type="button" onClick={resetProbe} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0F5D4E] transition hover:text-[#083F35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5D4E]">
              <RefreshCcw size={15} /> إعادة العيّنة
            </button>
          </aside>

          <div className="overflow-hidden rounded-[1.5rem] border border-[#20312D]/12 bg-[#20312D] shadow-[0_18px_50px_rgba(37,47,42,0.14)]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 md:px-6">
              <div className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-[#C47852]" /><span className="font-mono text-xs uppercase tracking-[0.16em] text-white/60">Evidence trace / custom-probe</span></div>
              <span className={`rounded-full px-3 py-1 font-mono text-xs ${probe.actual === expected ? "bg-[#1C6B59] text-[#E8F7ED]" : "bg-[#6D3425] text-[#FFEAE3]"}`}>{probe.actual === expected ? "PASS" : "REVIEW"}</span>
            </div>
            <div className="grid gap-px bg-white/10 md:grid-cols-2">
              {[{ label: "left", trace: probe.leftTrace }, { label: "right", trace: probe.rightTrace }].map(({ label, trace }) => (
                <div key={label} className="bg-[#20312D] p-5 md:p-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">{label}.original</p>
                  <p dir="rtl" className="mt-3 font-arabic text-2xl text-[#FBF7EF]">{trace.original || "∅"}</p>
                  <div className="my-5 h-px bg-white/10" />
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">{label}.normalized</p>
                  <p dir="rtl" className="mt-3 font-arabic text-2xl text-[#A6D9C7]">{trace.normalized || "∅"}</p>
                  <div className="mt-7 space-y-2">
                    {trace.transformations.length ? trace.transformations.map((transformation) => <div key={`${label}-${transformation.rule}`} className="rounded-lg bg-white/5 px-3 py-2 font-mono text-xs text-white/65">{transformation.rule}</div>) : <p className="font-mono text-xs text-white/40">no transforms</p>}
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-end md:p-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">decision</p>
                <p className="mt-2 text-lg font-semibold text-white">{probe.actual ? "تماثل الناتجان بعد السياسة." : "يبقى المدخلان مختلفين بعد السياسة."}</p>
                <p className="mt-2 text-sm text-white/55">القواعد الفعالة: {policyRules(policy).join(" · ")}</p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"><StatusMark pass={probe.actual === expected} /><span className="font-mono text-xs text-white/70">expected={String(expected)}</span></div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-7 xl:grid-cols-[1fr_0.8fr]">
          <div className="rounded-[1.5rem] border border-[#20312D]/12 bg-[#FAF7F0] p-5 shadow-[0_14px_38px_rgba(37,47,42,0.05)] md:p-7">
            <div className="flex flex-col gap-4 border-b border-[#20312D]/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="eyebrow">العيّنة الموثّقة</p><h3 className="mt-1 font-display text-2xl text-[#172421]">عقود بحث الاكتشاف</h3></div>
              <div className="flex items-center gap-3"><span className="text-sm font-semibold text-[#40514B]">{report.summary.passed}/{report.summary.total} pass</span><button type="button" onClick={copyReport} className="inline-flex items-center gap-2 rounded-lg border border-[#0F5D4E]/20 bg-[#E7F0EB] px-3 py-2 text-xs font-bold text-[#0F5D4E] transition hover:bg-[#D7E7DD]"><Copy size={14} /> نسخ Markdown</button></div>
            </div>
            <div className="mt-3 divide-y divide-[#20312D]/10">
              {report.results.map((result) => (
                <button key={result.id} type="button" onClick={() => setActiveId(result.id)} className={`group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 px-2 py-4 text-left transition ${result.id === active.id ? "-mx-2 rounded-xl bg-[#E9F0EA] px-4" : "hover:bg-[#F4EFE6]"}`}>
                  <StatusMark pass={result.passed} />
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#20312D]">{result.label}</span><span className="mt-1 block font-mono text-[11px] text-[#718079]">{result.id}</span></span>
                  <span className="font-mono text-xs text-[#5E6D67]">{result.kind}</span>
                </button>
              ))}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[1.5rem] bg-[#0F5D4E] p-6 text-[#F7F2E8] shadow-[0_18px_50px_rgba(15,93,78,0.18)] md:p-7">
            <img src="/manus-storage/arabic-contracts-specimen_5492ca50.jpg" alt="" className="absolute -bottom-8 -right-10 h-52 w-64 rotate-[-8deg] object-cover opacity-25 mix-blend-screen" />
            <div className="relative"><p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B8DED0]">selected evidence</p><div className="mt-5 flex items-start gap-4"><StatusMark pass={active.passed} /><div><h3 className="font-display text-2xl leading-tight">{active.label}</h3><p className="mt-2 text-sm leading-6 text-[#D8EDE4]">{active.explanation}</p></div></div>
              <div className="mt-7 rounded-xl border border-white/15 bg-[#083F35]/45 p-4 font-mono text-xs leading-6 text-[#D8EDE4]">
                <p>expected: {String(active.expected)}</p><p>actual: {String(active.actual)}</p>{active.invariant ? <p>rule: {active.invariant}</p> : <><p dir="rtl" className="mt-3 text-base text-white">{active.left?.original}</p><p dir="rtl" className="text-[#A6D9C7]">→ {active.left?.normalized}</p></>}
              </div>
              {active.violations?.length ? <div className="mt-4 flex gap-2 text-xs text-[#F6D5C7]"><ShieldAlert size={16} /><span>{active.violations.join(" · ")}</span></div> : null}
              <div className="mt-7 flex items-center gap-2 text-xs text-[#B8DED0]"><Clipboard size={15} /><span>كل دليل يُنتج محليًا من fixture versioned.</span></div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
