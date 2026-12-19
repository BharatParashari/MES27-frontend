import simnovus from './assets/simnovus.webp';
import mitmaa from './assets/mitmaa.webp';
import manipalTechnologies from './assets/manipal-technologies.webp';
import ananth from './assets/ananth.webp';
import knnd from './assets/knnd.webp';

// Roles and artwork from https://mes26.ecellmit.in/.
// Omit href for an unlinked logo. Use surface: 'pine' for artwork with white text.
export default {
  edition: 'MES 2026',
  heading: 'Partners in Creation',
  introduction: 'Our sponsors helped teams showcase prototypes at Innovation Mela and pitch their ventures at Pitch Tank.',
  featured: {
    role: 'Title Sponsor',
    name: 'SiMNOVUS',
    logo: simnovus,
    width: 950,
    height: 194,
    href: 'https://simnovus.com/',
  },
  groups: [
    {
      role: 'Innovation Mela Sponsor',
      sponsors: [
        {
          name: 'MIT Manipal Alumni Association',
          logo: mitmaa,
          width: 410,
          height: 446,
          href: 'https://mitmplalumni.manipal.edu/',
        },
      ],
    },
    {
      role: 'MES Partner',
      sponsors: [
        {
          name: 'Manipal Technologies Limited',
          logo: manipalTechnologies,
          width: 196,
          height: 125,
          href: 'https://manipaltechnologies.com/',
        },
      ],
    },
    {
      role: 'Event Sponsor',
      sponsors: [
        {
          name: 'Ananth Technologies',
          logo: ananth,
          width: 620,
          height: 269,
          surface: 'pine',
          href: 'https://www.ananthtech.com/',
        },
        {
          name: 'KNND Associates',
          logo: knnd,
          width: 250,
          height: 249,
          href: 'https://www.knndassociates.com/',
        },
      ],
    },
  ],
};
