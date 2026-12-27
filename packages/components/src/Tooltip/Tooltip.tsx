import styled from '@emotion/styled';
import { Tooltip as ReactTooltip } from 'react-tooltip';

const StyledTooltip = styled(ReactTooltip)`
  z-index: 9999 !important;
  text-align: center;
  border-radius: 5px !important;
  padding: 5px 10px !important;
`;

type TooltipProps = {
  id: string;
};

export const Tooltip = ({ id }: TooltipProps) => {
  return (
    <StyledTooltip
      id={id}
      positionStrategy="fixed"
      openEvents={{ mouseenter: true, focus: true }}
      closeEvents={{ mouseleave: true, blur: true }}
    />
  );
};
