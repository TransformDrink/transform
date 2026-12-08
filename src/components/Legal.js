import PageHero from '@/components/PageHero';

export default function Legal({ title, updated, children }) {
  return (
    <>
      <PageHero kick="Legal" title={title} lead={`Last updated ${updated}`} />
      <section className="prose-sec"><div className="wrap prose legal">{children}</div></section>
    </>
  );
}
