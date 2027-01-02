import { Box, Flex, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import CheckIcon from '@/components/ui/icons/check.svg?react';
import Close from '@/components/ui/icons/close.svg?react';

export interface FilterSection {
  title: string;
  options: { label: string; value: string }[];
  selectedValue: string;
  onSelect: (value: string) => void;
}

interface Props {
  isOpen: boolean;
  onDismiss: () => void;
  title: string;
  sections: FilterSection[];
  onApply: () => void;
  onReset: () => void;
}

export const MobileSortModal = (props: Props) => {
  const { isOpen, onDismiss, title, sections, onApply, onReset } = props;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onDismiss()}>
      <DialogContent variant="strong" showCloseButton={false} aria-label={title}>
        <Flex sx={{ flexDirection: 'column', maxHeight: '80vh' }}>
          <Flex
            sx={{
              justifyContent: 'space-between',
              alignItems: 'center',
              px: 3,
              py: 2,
              borderBottom: '2px solid',
              borderColor: 'muted',
            }}
          >
            <Box sx={{ width: 32 }} />
            <Text sx={{ fontSize: 4 }}>{title}</Text>
            <Button variant="ghost" size="icon-lg" onClick={onDismiss} aria-label="Close">
              <Close aria-hidden="true" />
            </Button>
          </Flex>

          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              mt: 2,
              mb: 2,
            }}
          >
            {sections.map((section, index) => (
              <Box key={section.title}>
                <Flex
                  sx={{
                    flexDirection: 'column',
                    px: 3,
                  }}
                >
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    <li>
                      <Flex
                        sx={{
                          paddingTop: '10px',
                          paddingBottom: '10px',
                          alignItems: 'center',
                          fontSize: 3,
                          justifyContent: 'space-between',
                        }}
                      >
                        <Text>{section.title}</Text>
                      </Flex>
                    </li>
                    {section.options.map((option) => (
                      <li key={option.value}>
                        <Flex
                          onClick={() => section.onSelect(option.value)}
                          sx={{
                            cursor: 'pointer',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingTop: '10px',
                            paddingBottom: '10px',
                            fontSize: 2,
                          }}
                        >
                          {option.label}
                          <Flex
                            sx={{
                              width: 22,
                              height: 22,
                              flexShrink: 0,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {section.selectedValue === option.value ? (
                              <CheckIcon aria-hidden="true" className="size-5.5 text-green" />
                            ) : null}
                          </Flex>
                        </Flex>
                      </li>
                    ))}
                  </ul>
                </Flex>
                {index < sections.length - 1 && (
                  <Box
                    sx={{
                      mt: 2,
                      mb: 2,
                      borderTop: '2px solid',
                      borderColor: 'softgrey',
                    }}
                  />
                )}
              </Box>
            ))}
          </Box>

          <Flex
            sx={{
              gap: 2,
              borderTop: '2px solid',
              borderColor: 'muted',
              paddingTop: '10px',
              paddingBottom: '10px',
              px: 3,
            }}
          >
            <Button size="lg" onClick={onApply} className="flex-1">
              Apply
            </Button>
            <Button variant="ghost" size="lg" onClick={onReset} className="flex-1">
              Reset
            </Button>
          </Flex>
        </Flex>
      </DialogContent>
    </Dialog>
  );
};
