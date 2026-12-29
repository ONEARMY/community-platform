import arrayMutators from 'final-form-arrays';
import type { PropsWithChildren } from 'react';
import { Form } from 'react-final-form';
import { vi } from 'vitest';

import { FactoryUser } from '../factories/User';

export const SettingsFormProvider = ({ children }: PropsWithChildren) => {
  const user = FactoryUser();

  const formProps = {
    formValues: user,
    onSubmit: vi.fn(),
    mutators: { ...arrayMutators },
    component: () => children,
  };

  return <Form {...formProps} />;
};
