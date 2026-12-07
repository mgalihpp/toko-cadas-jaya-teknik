import { Skeleton } from "@/components/ui/skeleton";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Skeleton"
      lede="A placeholder with the shape of the content that is loading."
      importLine='import { Skeleton } from "@/components/ui/skeleton"'
      examples={[
        {
          title: "Product card",
          description: "Match the real layout so nothing jumps when data arrives.",
          preview: (
            <div className="flex w-56 flex-col gap-2">
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ),
          code: `<Skeleton className="h-28 w-full rounded-xl" />
<Skeleton className="h-4 w-3/4" />
<Skeleton className="h-4 w-1/2" />`,
        },
      ]}
      whenToUse={["Lists and cards whose data comes from the server."]}
      whenNotToUse={["A short wait of a button → loading state on the button."]}
      doExample={{ title: "Same size as the content", text: "Use the real card's height and width." }}
      dontExample={{ title: "One big grey block", text: "It hides the layout and causes a jump." }}
      sourcePath="src/components/ui/skeleton.tsx"
      api={[{ prop: "className", type: "string", def: "–", description: "Set the size and radius." }]}
    />
  );
}
