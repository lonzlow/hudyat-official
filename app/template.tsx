// Next remounts this on every route change, so the enter animation plays on each navigation.
// Opacity and a short rise; motion-reduce turns the movement off and keeps the fade.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 motion-safe:ease-out">
      {children}
    </div>
  );
}
