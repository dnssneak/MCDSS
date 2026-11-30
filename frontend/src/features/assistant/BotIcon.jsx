// Assistant robot icon (docs/design/assets/icons/assistant-bot-icon.svg). The eyes blink.
export default function BotIcon() {
  return (
    <svg className="mc-icon bot" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 7.5h6a5 5 0 0 1 5 5v1.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-1.5a5 5 0 0 1 5-5zM12 7.5V5.2M12 1.6v3M10.5 3.1h3M2 12.5v2M22 12.5v2M10 16.2c1.2.8 2.8.8 4 0" />
      <path className="eyes" d="M9.5 11.6v1.6M14.5 11.6v1.6" strokeWidth="2.4" />
    </svg>
  );
}
