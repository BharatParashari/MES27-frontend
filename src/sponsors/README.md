# MES sponsors

Run `pnpm dev` from the project root and open [the sponsor preview](http://localhost:5173/sponsor-demo.html). The preview also ships with `pnpm build`.

## Add the section to the homepage

Import `Sponsors` from `src/sponsors/Sponsors.jsx`. The component loads its own stylesheet and has the anchor `#sponsors`. Use it directly after Passes in the combined homepage.

```jsx
<Passes />
<Sponsors />
```

The preview is independent because this project contains separate demos for each section. Keep the section in the page's normal scroll flow so the sticky stage can track the window.

## Motion and interaction

Scroll down or activate **Explore sponsors** to expand the photo. Hover over a logo to pause, or use the play and pause control. Hover or tab through the directory to center a sponsor in the spiral. The directory lists each sponsor once, even when the spiral repeats logos to complete a turn. Reduced motion opens the directory immediately with autoplay off.

The section adapts [InfiniteSpiral](https://github.com/DavidHDev/react-bits/tree/main/src/content/Components/InfiniteSpiral) and [ScrollExpand](https://github.com/DavidHDev/react-bits/tree/main/src/content/Animations/ScrollExpand) from React Bits. Keep the [license](./React-Bits-LICENSE.md) with the source. The [community photo](https://mes26.ecellmit.in/images/community.jpg) is from the MES site and credits Kushagra Tulsiyani.

## Update the roster

1. Add each approved logo to `src/sponsors/assets/` and import it in [sponsorsData.js](./sponsorsData.js). Use a transparent image with minimal empty space around the mark.
2. Update `edition`, `heading` and the optional `introduction` together. Keep the copy specific to the new edition. The component adds the heading’s final period.
3. Update `featured` with the title sponsor, or omit it if there is none. Choose a logo that works on dark green.
4. Add or remove roles in `groups` and edit each role’s `sponsors` list. Set the logo’s intrinsic `width` and `height` in pixels. Use `surface: 'pine'` for a supporting logo with white lettering. Omit `href` if there is no website. Omit `logo` to show the sponsor’s name.
5. Preview at phone and desktop widths. Check that the edition, roles, contrast and links are correct. Empty groups are skipped and an empty roster hides the section.

The initial [MES 2026 roster and artwork](https://mes26.ecellmit.in/) follow the [previous homepage](https://github.com/E-Cell-MIT-MPL/MES/blob/2697addf9dac7df1733eabfc92df38d81690d92a/app/page.tsx#L405-L450). The local Archivo font uses the [SIL Open Font License](./assets/Archivo-OFL.txt).
