const trim = (value: string | undefined): string => value?.trim() ?? "";

const getYoutubeEmbedUrl = (input: string): string => {
  const fallback = "https://www.youtube.com/embed/ppOwerKTu40";

  if (!input) {
    return fallback;
  }

  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube.com/embed/${id}` : fallback;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}` : fallback;
      }

      if (url.pathname.startsWith("/shorts/")) {
        const id = url.pathname.split("/").filter(Boolean)[1];
        return id ? `https://www.youtube.com/embed/${id}` : fallback;
      }

      if (url.pathname.startsWith("/embed/")) {
        const id = url.pathname.split("/").filter(Boolean)[1];
        return id ? `https://www.youtube.com/embed/${id}` : fallback;
      }
    }
  } catch {
    return fallback;
  }

  return fallback;
};

const youtubeEmbedUrl = getYoutubeEmbedUrl(
  trim(process.env.NEXT_PUBLIC_YOUTUBE_VIDEO_URL),
);

export const VideoSection = () => {
  return (
    <section className="border-y border-gray-800 bg-black/40 py-12 md:py-16">
      <div className="container mx-auto px-4">
        <h3 className="mb-6 text-center text-2xl font-bold text-white md:text-4xl">
          Watch SOLA Gameplay
        </h3>

        {youtubeEmbedUrl ? (
          <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
            <div className="relative aspect-video w-full">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={youtubeEmbedUrl}
                title="SOLA YouTube Video"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-gray-400">
            Set <code>NEXT_PUBLIC_YOUTUBE_VIDEO_URL</code> to display a video.
          </p>
        )}
      </div>
    </section>
  );
};
