import { copycat } from '@snaplet/copycat';

export const ADMIN_LOGIN = {
  email: 'admin@seed.com',
  password: 'testing1234',
};

export const usersSeed = () => [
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
  {
    email: ADMIN_LOGIN.email,
  },
];
