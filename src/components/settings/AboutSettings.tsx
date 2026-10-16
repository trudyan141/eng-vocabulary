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
        <p className="text-sm text-muted">
          CoachMyEnglish helps you build a daily English habit with vocabulary,
          interactive speaking role-plays, smart news reader, and spaced repetition flashcards.
        </p>
        <div className="flex items-center gap-3 mt-2">
            Version 5.2.0
          <button data-intent="secondary"
            onClick={onShowChangelog}
            className="text-sm text-accent hover:text-accent hover:underline transition-colors"
          >
            Changelog
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
