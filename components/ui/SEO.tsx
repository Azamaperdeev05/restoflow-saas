import { useEffect } from "react";

interface SEOProps {
  title: string;
  description?: string;
}

export const SEO = ({ title, description }: SEOProps) => {
  useEffect(() => {
    // Save original title
    const originalTitle = document.title;

    // Update title
    document.title = title;

    // Update meta description
    // Update meta description
    const updateMeta = (name: string, content: string, property = false) => {
      const selector = property
        ? `meta[property="${name}"]`
        : `meta[name="${name}"]`;
      let meta = document.querySelector(selector);
      if (meta) {
        meta.setAttribute("content", content);
      } else {
        meta = document.createElement("meta");
        if (property) meta.setAttribute("property", name);
        else meta.setAttribute("name", name);
        meta.setAttribute("content", content);
        document.head.appendChild(meta);
      }
    };

    if (description) {
      updateMeta("description", description);
      updateMeta("og:description", description, true);
      updateMeta("twitter:description", description, true);
    }

    updateMeta("og:title", title, true);
    updateMeta("twitter:title", title, true);

    return () => {
      // Restore original title on unmount (optional, but good practice)
      // For a full page navigation, this might not matter, but for SPA it's nice.
      // However, usually we want the next page to set its own title.
    };
  }, [title, description]);

  return null;
};
