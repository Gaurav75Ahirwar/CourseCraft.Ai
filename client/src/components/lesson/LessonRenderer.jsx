import HeadingBlock from "./blocks/HeadingBlock";
import ParagraphBlock from "./blocks/ParagraphBlock";
import CodeBlock from "./blocks/CodeBlock";
import VideoBlock from "./blocks/VideoBlock";
import MCQBlock from "./blocks/MCQBlock";

const blockComponents = {
  heading: HeadingBlock,
  paragraph: ParagraphBlock,
  code: CodeBlock,
  video: VideoBlock,
  mcq: MCQBlock,
};

export default function LessonRenderer({ content }) {
  // The first heading repeats the lesson title, which the page already shows
  const blocks = content.filter((b, i) => !(i === 0 && b.type === "heading"));

  return (
    <div>
      {blocks.map((block, i) => {
        const Block = blockComponents[block.type];
        if (!Block) return null;

        const startsQuiz =
          block.type === "mcq" && blocks[i - 1]?.type !== "mcq";

        return (
          <div key={i}>
            {startsQuiz && (
              <h3 className="mt-10 text-xl font-bold">
                Check your understanding
              </h3>
            )}
            <Block block={block} />
          </div>
        );
      })}
    </div>
  );
}
