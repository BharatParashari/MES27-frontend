# NIRMAN footer

`src/footer/Footer.jsx` and `FooterArch.jsx` are the complete footer extracted from the NIRMAN unified site. The arch keeps its original scroll-driven draw and reverse animation. Styles and font assets live in this folder; no other site sections are included.

Open `/footer.html` during development or in the production build to inspect the standalone footer. The demo provides scroll space so the arch can animate naturally. To use the component in a host page, import `Footer` and render it at the end of that page. It uses hash routes by default; pass `linkFor` to map navigation to the host site's routes.
