// Stand-in for a project picture that doesn't exist yet: the name, large, on dark lava.
// No dependencies, so both the home page and the project pages can use it.
export function TitleCard({ name, className = "" }) {
  return (
    <div
      data-title-card
      className={`flex items-center justify-center w-full h-full min-h-48 p-8 bg-DarkLava text-primary ${className}`}
    >
      <span className="font-amiamie text-4xl md:text-6xl leading-none text-center">{name}</span>
    </div>
  );
}
