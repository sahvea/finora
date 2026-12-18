type Props = {
  cents: boolean;
  onPress: (glyph: string) => void;
  onErase: () => void;
};

const GLYPHS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0'];

const labelOf = (glyph: string) => (glyph === ',' ? 'запятая' : glyph);

export const Keypad = ({ cents, onPress, onErase }: Props) => (
  <div className="grid grid-cols-3 gap-6 px-14">
    {GLYPHS.map((glyph) => {
      const muted = glyph === ',' && !cents;

      return (
        <button
          key={glyph}
          type="button"
          disabled={muted}
          onClick={() => onPress(glyph)}
          aria-label={muted ? 'запятая недоступна' : labelOf(glyph)}
          className={`flex h-54 items-center justify-center rounded-md text-24 font-medium ${
            muted ? 'text-border' : ''
          }`}
        >
          {glyph}
        </button>
      );
    })}
    <button
      type="button"
      onClick={onErase}
      aria-label="стереть"
      className="flex h-54 items-center justify-center rounded-md text-24 font-medium"
    >
      ⌫
    </button>
  </div>
);
