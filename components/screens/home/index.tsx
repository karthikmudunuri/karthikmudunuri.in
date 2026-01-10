import { FlipSentences } from "@/components/flipsentences";
import * as FadeIn from "@/components/motion/staggers/fade";
import { Posts } from "@/components/posts";

import Link from "next/link";


const Spacer = () => <div style={{ marginTop: "24px" }} />;

const FlipSentencesComponent = () => {
  return (
    <div>
      <FlipSentences className="text-muted text-sm" sentences={["Frontend Engineer", "Open Source Contributor"]} />
    </div>
  );
};

export default function Home() {
  return (
    <FadeIn.Container>
      <FadeIn.Item>
        <div className="flex justify-between">
          <div>
            <h1>Karthik Mudunuri</h1>
            <FlipSentencesComponent />
          </div>
        </div>
      </FadeIn.Item>
      <Spacer />
      <FadeIn.Item>
        <p className="text-tertiary">I&apos;m a frontend engineer based in Hyderabad, India.</p>

        <p className="mt-6 text-tertiary">
          I enjoy building thoughtful user interfaces and developer tools that feel simple, intentional, and reliable. I&apos;m drawn to the details that often
          go unnoticed but quietly shape how software feels and works.
        </p>

        <p className="mt-6 text-tertiary">
          I recently completed my graduation and am currently focusing on modern infrastructure, learning Docker and Kubernetes to better understand how
          applications are built, shipped, and run at scale.
        </p>

        <p className="mt-6 text-tertiary">
          You can reach out to me on{" "}
          <Link href="https://twitter.com/madebykarthik" className="inline-flex items-center gap-1 text-muted underline">
            Twitter
          </Link>{" "}
          or see more of my work on{" "}
          <Link href="https://github.com/karthikmudunuri" className="inline-flex items-center gap-1 text-muted underline">
            GitHub
          </Link>
          .
        </p>
      </FadeIn.Item>
      <FadeIn.Item>
        <Posts category="works" />
      </FadeIn.Item>
      <FadeIn.Item>
        <Posts category="craft" />
      </FadeIn.Item>
      <FadeIn.Item>
        <Posts category="writings" />
      </FadeIn.Item>
      
      <Spacer />
    </FadeIn.Container>
  );
}
