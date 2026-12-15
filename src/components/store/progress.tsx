import { cn } from "cn";

/** The browser's own progress bar, with a light track so that an empty one does not look full. */
export function Progress({ className, ...props }: React.ComponentProps<"progress">) {
  return (
    <progress
      className={cn(
        "h-2 appearance-none overflow-hidden rounded-full border-0 bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary",
        className,
      )}
      {...props}
    />
  );
}
