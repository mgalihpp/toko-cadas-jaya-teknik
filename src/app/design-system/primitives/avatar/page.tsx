import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { ComponentDoc } from "../../_components/component-doc";

export default function Page() {
  return (
    <ComponentDoc
      group="Primitives"
      title="Avatar"
      lede="A person's picture, or their initials when there is none."
      importLine='import { Avatar } from "@/components/ui/avatar"'
      examples={[
        {
          title: "Fallback and group",
          description: "Initials appear when the image is missing or still loading.",
          preview: (
            <>
              <Avatar><AvatarFallback>BS</AvatarFallback></Avatar>
              <AvatarGroup>
                <Avatar><AvatarFallback>AW</AvatarFallback></Avatar>
                <Avatar><AvatarFallback>CL</AvatarFallback></Avatar>
                <AvatarGroupCount>+5</AvatarGroupCount>
              </AvatarGroup>
            </>
          ),
          code: `<Avatar><AvatarFallback>BS</AvatarFallback></Avatar>
<AvatarGroup>
  <Avatar><AvatarFallback>AW</AvatarFallback></Avatar>
  <AvatarGroupCount>+5</AvatarGroupCount>
</AvatarGroup>`,
        },
      ]}
      whenToUse={["Account menus, reviewer names on ulasan."]}
      whenNotToUse={["A product photo → use an image with a radius."]}
      doExample={{ title: "Two-letter initials", text: "First letters of the first and last name." }}
      dontExample={{ title: "A full name inside the circle", text: "It overflows. Put the name beside the avatar." }}
      sourcePath="src/components/ui/avatar.tsx"
      api={[
        { prop: "size", type: '"sm" | "default" | "lg"', def: '"default"', description: "Diameter of the avatar." },
        { prop: "AvatarImage src", type: "string", def: "–", description: "Picture URL. Falls back to AvatarFallback." },
      ]}
    />
  );
}
