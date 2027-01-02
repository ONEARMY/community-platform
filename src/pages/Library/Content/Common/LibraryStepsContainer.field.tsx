import { animated, useTransition } from '@react-spring/web';
import { FieldArray } from 'react-final-form-arrays';
import { LibraryStepField } from 'src/pages/Library/Content/Common/LibraryStep.field';
import { COMPARISONS } from 'src/utils/comparisons';
import { Box, Flex, Heading, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import Add from '@/components/ui/icons/add.svg?react';

import { buttons as buttonsLabel, steps as stepsLabel } from '../../labels';

interface IPropsAnimation {
  children: React.ReactNode;
  animationKey: string;
}

const AnimatedStep = ({ children, animationKey }: IPropsAnimation) => {
  const transitions = useTransition(true, {
    keys: animationKey,
    from: { opacity: 0 },
    enter: { opacity: 1 },
    leave: { opacity: 0, display: 'none' },
    config: { duration: 200 },
  });

  return (
    <>
      {transitions((style, item) => item && <animated.div style={style}>{children}</animated.div>)}
    </>
  );
};

export const LibraryStepsContainerField = ({
  contentType = 'projects',
  contentId = null,
}: {
  contentType?: 'projects' | 'research' | 'questions' | 'news';
  contentId?: number | null;
}) => {
  return (
    <FieldArray name="steps" isEqual={COMPARISONS.step}>
      {({ fields }) => (
        <Flex sx={{ flexDirection: 'column', gap: 4 }}>
          <Box>
            <Heading as="h2" variant="h2">
              Steps
            </Heading>
            <Text
              sx={{ fontSize: 2 }}
              dangerouslySetInnerHTML={{
                __html: stepsLabel.heading.description as string,
              }}
            />
          </Box>
          {fields.map((name, index: number) => (
            <AnimatedStep
              key={`${fields.value[index]._animationKey}-${index}`}
              animationKey={`${fields.value[index]._animationKey}-${index}`}
            >
              <LibraryStepField
                key={`${fields.value[index]._animationKey}-${index}2`}
                name={name}
                index={index}
                moveStep={(from, to) => {
                  if (to !== fields.length && to >= 0) {
                    // Move form fields
                    fields.move(from, to);
                  }
                }}
                images={fields.value[index].images || []}
                onDelete={(fieldIndex: number) => {
                  fields.remove(fieldIndex);
                }}
                contentType={contentType}
                contentId={contentId}
              />
            </AnimatedStep>
          ))}
          <Flex>
            <Button
              type="button"
              data-cy="add-step"
              className="mx-auto"
              variant="secondary"
              size="lg"
              onClick={() => {
                fields.push({
                  title: '',
                  description: '',
                  images: [],
                });
              }}
            >
              <Add data-icon="inline-start" aria-hidden="true" />
              {buttonsLabel.steps.add}
            </Button>
          </Flex>
        </Flex>
      )}
    </FieldArray>
  );
};
