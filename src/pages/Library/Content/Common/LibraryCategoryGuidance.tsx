import type { Category } from 'oa-shared';
import { Alert, AlertDescription } from '@/components/ui/alert';

const guidance = {
  guides: {
    main:
      'Cover image should show the topic of the guide<br/>' +
      'Steps we suggest: ' +
      '<ol><li>Explain the Guide</li>' +
      '<li>Talk about the process (as many steps as you need)</li>' +
      '<li>Talk about the challenges (as many steps as you need)</li>' +
      '<li>Tips & tricks</li>' +
      '<li>Show the final outcome</li></ol>',
  },
  machines: {
    main:
      'Cover image should show the fully built machine<br/>' +
      'Steps we suggest: ' +
      '<ol><li>Explain the machine</li>' +
      '<li>Mention tools required</li>' +
      '<li>Challenges building the machine </li>' +
      '<li>Explain how to run it</li>' +
      '<li>Tips & tricks</li>' +
      '<li>Link to the Bazar if you sell it there</li></ol>',
  },
  moulds: {
    main:
      'Cover image should show the fully built mould<br/>' +
      'Steps we suggest: ' +
      '<ol><li>Explain the mould</li>' +
      '<li>Mention tools required</li>' +
      '<li>Challenges producing the mould</li>' +
      '<li>Explain how to use the mould</li>' +
      '<li>Tips & tricks</li>' +
      '<li>Show the final product</li>' +
      '<li>Link to the Bazar if you sell it there</li></ol>',
  },
  products: {
    main:
      'Cover image should show the final product<br/>' +
      'Steps we suggest: ' +
      '<ol><li>Explain the product</li>' +
      '<li>Talk about the process (as many steps as you need)</li>' +
      '<li>Talk about the challenges of making it (as many steps as you need)</li>' +
      '<li>Tips & tricks</li>' +
      '<li>Show the final product</li>' +
      '<li>Link to the Bazar if you sell it there</li></ol>',
  },
};

interface IProps {
  category?: Category;
  type: 'main' | 'files';
}

export const LibraryCategoryGuidance = ({ category, type }: IProps) => {
  if (!category) {
    return null;
  }

  const label = category.name.toLowerCase();
  const labelExists = !!guidance[label] && !!guidance[label][type];

  if (!labelExists) {
    return null;
  }

  return (
    <Alert variant="info">
      <AlertDescription
        size="sm"
        className="text-left [&_ol]:mt-1 [&_ol]:mb-0"
        dangerouslySetInnerHTML={{ __html: guidance[label][type] }}
      />
    </Alert>
  );
};
