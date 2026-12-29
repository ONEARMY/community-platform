import { Icon } from 'oa-components';
import { useState } from 'react';
import { Field, type FieldProps, type FieldRenderProps } from 'react-final-form';

export const PasswordField = ({
  name,
  component,
  ...rest
}: FieldProps<string, FieldRenderProps<string>>) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <Field
      {...rest}
      name={name}
      component={component}
      type={isPasswordVisible ? 'text' : 'password'}
      sx={{
        paddingRight: 8,
      }}
      endAdornment={
        <Icon
          sx={{
            display: 'flex',
            alignItems: 'center',
          }}
          glyph={isPasswordVisible ? 'hide' : 'show'}
          onClick={() => setIsPasswordVisible(!isPasswordVisible)}
          size="25"
        />
      }
      required
    />
  );
};
