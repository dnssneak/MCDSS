// A page that has only its heading.
import PageLayout from "./PageLayout.jsx";

export default function HeadingPage({ title }) {
  return (
    <PageLayout title={title}>
      <div className="mc-pagehead">
        <h1>{title}</h1>
      </div>
    </PageLayout>
  );
}
