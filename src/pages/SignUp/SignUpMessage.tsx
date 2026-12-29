import { Icon } from 'oa-components';
import emailIllustration from 'src/assets/images/email.svg';
import { ORGANISATION_SIGNUP_STEPS } from 'src/pages/SignUp/constants';
import { Card, CardContent } from '@/components/ui/card';
import { Stepper } from '@/components/ui/stepper';

interface IProps {
  email: string | null;
  isOrganisation?: boolean;
}

const SignUpMessagePage = ({ email, isOrganisation = false }: IProps) => {
  return (
    <div className="mx-auto mt-10 mb-4 w-full max-w-124 px-2 md:mt-20">
      <img src={emailIllustration} loading="lazy" alt="" />
      <div className="flex -translate-y-10 flex-col">
        <div className="z-3 self-center rounded-3xl border-2 border-black">
          <Icon
            glyph="star-active"
            size={60}
            sx={{
              backgroundColor: '#ffedd6',
              border: '5px solid #fff',
              borderRadius: 25,
              padding: 2,
            }}
          />
        </div>
        <Card variant="outline" className="-translate-y-5">
          <CardContent gap="sm" className="mt-2 flex flex-col">
            {isOrganisation && <Stepper steps={ORGANISATION_SIGNUP_STEPS} activeStep={1} />}
            <h1 className="text-center text-2xl font-semibold">Welcome to One Army!</h1>
            <p className="text-center text-muted-foreground">
              Before you dive in, confirm your email with the link we've sent to{' '}
              <span className="highlight-marker px-1">{email}</span>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignUpMessagePage;
