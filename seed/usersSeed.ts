import { copycat } from '@snaplet/copycat';
import { extraPeople, variedUser } from './variedSeed';

const namedUsers = () => [
  {
    email: 'jereerickson92@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'aldaplaskett48@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'sampathpini67@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'galenagiugovaz15@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'veniaminjewell33@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'cortneybrown81@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'melisavang56@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'lianabegam24@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'akromstarkova72@seed.com',
    password: copycat.password({}),
  },
  {
    email: 'mirzoblazkova19@seed.com',
    password: copycat.password({}),
  },
];

export const usersSeed = () =>
  [
    ...namedUsers(),
    ...extraPeople().map(({ email }) => ({ email, password: copycat.password({}) })),
  ].map((user, index) => ({ ...user, ...variedUser(index) }));
