import type React from "react";

import { cn } from "@/lib/cn";

import styles from "./styles.module.css";

const Preview = ({
  children,
  codeblock,
  className,
  compact,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  codeblock?: string;
  compact?: boolean;
}) => (
  <figure data-with-codeblock={codeblock} data-compact={compact} className={cn(styles.preview, className)} {...props}>
    {children}
  </figure>
);

export default Preview;
