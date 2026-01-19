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
          CoachMyEnglish is your all-in-one AI learning companion features OpenAI human-like voices, 
          interactive speaking role-plays, smart news reader, and spaced repetition flashcards.
        </p>
        <div className="flex items-center gap-3 mt-2">
            Version 5.0.0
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
