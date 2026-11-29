// Row of tabs. Each tab is { id, label }.
export default function Tabs({ tabs, selected, onSelect }) {
  return (
    <div className="mc-tabs" role="tablist">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          role="tab"
          type="button"
          aria-selected={id === selected}
          onClick={() => onSelect(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
