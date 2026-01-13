import { useEffect } from 'react';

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
    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', description);
      } else {
        // Create if doesn't exist
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = description;
        document.head.appendChild(meta);
      }
    }

    return () => {
      // Restore original title on unmount (optional, but good practice)
      // For a full page navigation, this might not matter, but for SPA it's nice.
      // However, usually we want the next page to set its own title.
    };
  }, [title, description]);

  return null;
};
