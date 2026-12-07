import { Progress } from "@/components/ui/progress";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Progress"
      lede="Shows how far a known task has come."
      importLine='import { Progress } from "@/components/ui/progress"'
      examples={[
        {
          title: "Values",
          description: "0 to 100.",
          preview: (
            <div className="flex w-full max-w-sm flex-col gap-4">
              <Progress value={20} />
              <Progress value={60} />
              <Progress value={100} />
            </div>
          ),
          code: `<Progress value={20} />
<Progress value={60} />
<Progress value={100} />`,
        },
      ]}
      whenToUse={["Upload progress, checkout steps, stock level."]}
      whenNotToUse={["Unknown duration → Spinner or Skeleton."]}
      doExample={{ title: "A number next to the bar", text: "\"3 dari 5 langkah\" makes the value exact." }}
      dontExample={{ title: "A bar that never moves", text: "Use a spinner when the duration is unknown." }}
      sourcePath="src/components/ui/progress.tsx"
      api={[{ prop: "value", type: "number", def: "0", description: "Percent complete, 0 to 100." }]}
    />
  );
}
