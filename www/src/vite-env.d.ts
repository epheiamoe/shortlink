/// <reference types="vite/client" />

declare const __CONFIG__: {
  brand: {
    name: string;
    tagline: string;
    logoUrl: string;
    primaryColor: string;
  };
  deployment: {
    shortDomain: string;
    wwwDomain: string;
    repoOwner: string;
    repoName: string;
    branch: string;
  };
};
