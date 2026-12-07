export function InsightBar({ text }: { text: string }) {
  return (
    <aside className="insight-bar show" aria-label="核心结论">
      <svg width="20" height="24" viewBox="0 0 20 24" fill="none" aria-hidden="true">
        <path d="M4 3h12v17l-6-4-6 4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M7 7h6M7 10h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <div dangerouslySetInnerHTML={{ __html: text }} />
    </aside>
  );
}
