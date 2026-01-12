import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface AboutSettingsProps {
  onShowChangelog: () => void;
}

export default function AboutSettings({ onShowChangelog }: AboutSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>About</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-400">
          matgoc-voca is a modern vocabulary learning app with natural pronunciation 
          and spaced repetition flashcards.
        </p>
        <div className="flex items-center gap-3 mt-2">
          <p className="text-sm text-gray-500">
            Version 2.2.0
          </p>
          <button
            onClick={onShowChangelog}
            className="text-sm text-violet-400 hover:text-violet-300 hover:underline transition-colors"
          >
            Changelog
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
