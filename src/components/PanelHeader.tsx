const PanelHeader = ({ title, description }: { title: string; description?: string }) => (
  <header className="mb-6">
    <h2 className="text-2xl font-semibold tracking-tight text-ctp-text">{title}</h2>
    {description ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ctp-subtext0">{description}</p> : null}
  </header>
);

export default PanelHeader;
