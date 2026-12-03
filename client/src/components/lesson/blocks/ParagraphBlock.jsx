export default function ParagraphBlock({ block }) {
  return (
    <p className="mt-4 font-serif text-lg leading-8 text-fg/90">{block.text}</p>
  );
}
