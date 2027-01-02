import type { ReactNode } from 'react';
import type { FieldRenderProps } from 'react-final-form';

// any props can be passed to field and down to child component
// input and meta props come from react field render props and will be
// picked up by typing
export type FieldProps = FieldRenderProps<any, any> & {
  disabled?: boolean;
  children?: ReactNode;
  'data-cy'?: string;
  customOnBlur?: (event: any) => void;
};

export interface SelectOption {
  label: string;
  value: string;
}

type EmptyObj = Record<never, never>;

export type IStepErrorsList = (INestedErrorList | EmptyObj)[];

export interface INestedErrorList {
  [key: string]: string;
}

export interface ITopLevelErrorsList {
  [key: string]: string | IStepErrorsList;
}

export interface IErrorsListSet {
  errors: ITopLevelErrorsList;
  keys: string[];
  labels: Record<string, { title: string }>;
  title?: string;
}

export type MainFormAction = 'create' | 'edit';
