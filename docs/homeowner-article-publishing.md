# Publishing across the four homeowner sites

The network publishes each shared English-language topic with a reviewed version for Kern County, Polk County, Hidalgo County and East Baton Rouge Parish. Existing local supplements, including Hidalgo’s Spanish-language introduction and Louisiana’s succession guide, have their own audiences and routes.

Give all four versions the same `topic` key. Put shared educational guidance in `content/localized-articles.js` and each jurisdiction’s facts, examples, sources and metadata in the appropriate market. An existing local guide can fulfill a topic when it answers the same homeowner question. Keep its URL and publication date.

Before approving a version, check which rules apply, use authoritative local sources and link to resources available in that market. Offer homeowners the site’s existing first-party inquiry where enabled. Workside Software operates the sites and provides information and connection services only.

Each approved version supplies its own entry to its site’s article index, sitemap and `llms.txt`; the public article route list uses the same registry. The production build checks that every shared topic has exactly one approved version per market. When a new topic is still in preparation, leave its drafts unpublished until all four versions are ready.

When shared advice changes, update the common guidance and check the four variants together. Update a state-specific fact and its source in the affected version when a law or local procedure changes.
