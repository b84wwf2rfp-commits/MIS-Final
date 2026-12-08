import { RIVER, SP, WEATHER, ago, initials, lengthTier, sunLabel, type Post } from "@/lib/game";
import { FishIcon } from "./icons";

const PHOTO_OK = /^data:image\/(jpeg|png|webp);base64,/;

/** One catch, colored by species. In history it shows the water and date instead of the angler. */
export default function PostCard({ post, mine, inHistory = false }: { post: Post; mine: boolean; inHistory?: boolean }) {
  const s = SP[post.species];
  if (!s) return null;
  const tier = lengthTier(post.length);
  const river = RIVER[post.river]?.name ?? "";
  const date = new Date(post.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return (
    <article className={`post th ${s.id}`}>
      <div className="ph">
        {post.photo && PHOTO_OK.test(post.photo) ? (
          // A data URL from the database; next/image adds nothing here.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.photo} alt={`${s.name} caught on the ${river}`} />
        ) : (
          <FishIcon size={64} strokeWidth={1.4} />
        )}
        <div className="len">{Math.round(post.length)} in</div>
      </div>
      <div className="body">
        <div className="who">
          <div
            className="av"
            aria-hidden="true"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accentText)", fontWeight: 700, fontSize: 13 }}
          >
            {initials(post.angler)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sp">{s.name}</div>
            <div className="small" style={{ color: "var(--label)" }}>
              {inHistory ? `${river} · ${date}` : `${mine ? "You" : post.angler || "Angler"} · ${ago(post.created_at)}`}
            </div>
          </div>
          {tier && <div className="bdg">{tier}+ INCHES</div>}
        </div>
        <div className="cond">
          <div>
            <span>Fly</span> {post.fly || "—"}
          </div>
          <div>
            <span>Sun</span> {sunLabel(post.sun)}
          </div>
          <div>
            <span>Weather</span> {WEATHER[post.weather] ?? "—"}
          </div>
          <div>
            <span>Temp</span> {Math.round(post.temp)}°F
          </div>
        </div>
      </div>
    </article>
  );
}
