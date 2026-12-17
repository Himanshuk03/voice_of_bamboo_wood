import { THREAD_COLORS } from '../utils/fluteOptions';

function Radios({ name, value, onChange, options }) {
  return (
    <div className="radio-group">
      {options.map(([val, text]) => (
        <label key={val}>
          <input type="radio" name={name} checked={value === val} onChange={() => onChange(val)} />
          {text}
        </label>
      ))}
    </div>
  );
}

function ColorPicker({ label, value, onChange, blocked }) {
  return (
    <div className="field">
      <label>{label} *</label>
      <div className="swatches">
        {THREAD_COLORS.map((c) => (
          <button
            type="button"
            key={c.name}
            className={value === c.name ? 'swatch on' : 'swatch'}
            disabled={blocked === c.name}
            onClick={() => onChange(c.name)}
          >
            <span className="dot" style={{ background: c.hex }} />
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

// uid keeps the radio buttons of different cards separate. types = flute types the seller offers.
export default function OptionsPicker({ uid, value, onChange, types = [] }) {
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="options-picker">
      <div className="field">
        <label>Holding Style *</label>
        <Radios
          name={`hold-${uid}`}
          value={value.holding_style}
          onChange={(v) => set({ holding_style: v })}
          options={[['LEFT', 'Left Handed Flute'], ['RIGHT', 'Right Handed Flute']]}
        />
      </div>

      <div className="field">
        <label>Thread Color Combination on Flute *</label>
        <Radios
          name={`thread-${uid}`}
          value={value.thread_option}
          onChange={(v) => set({ thread_option: v, ...(v === 'CUSTOM' ? {} : { thread_color1: '', thread_color2: '' }) })}
          options={[['DEFAULT', 'Default Color'], ['NONE', 'Without Thread'], ['CUSTOM', 'Select any two colors']]}
        />
      </div>
      {value.thread_option === 'CUSTOM' && (
        <>
          <ColorPicker label="First colour" value={value.thread_color1} onChange={(v) => set({ thread_color1: v })} blocked={value.thread_color2} />
          <ColorPicker label="Second colour" value={value.thread_color2} onChange={(v) => set({ thread_color2: v })} blocked={value.thread_color1} />
        </>
      )}

      {types.length > 1 && (

        <div className="field">
          <label>Select Any One Flute Type *</label>
          <Radios
            name={`ftype-${uid}`}
            value={value.flute_type}
            onChange={(v) => set({ flute_type: v })}
            options={[['NATURAL_KNOT_BAMBOO', 'With Natural Knot Bamboo'], ['ARTIFICIAL_CORK', 'Artificial Cork Flute']]}
          />
        </div>
      )}

            <div className="field">
        <label>Type Your Name To Be Engraved on this Flute (optional)</label>
        <input
          value={value.engrave_text || ''}
          onChange={(e) => set({ engrave_text: e.target.value.replace(/[^A-Za-z0-9 .\-']/g, '').slice(0, 15) })}
          maxLength={15}
          placeholder="Leave blank for no engraving"
        />
        <small className="hint">
          {(value.engrave_text || '').length}/15 characters. Letters, numbers, space, dot, hyphen. An engraved flute
          cannot be returned if it arrives in good condition (see the Return Policy on the product page).
        </small>
      </div>
    </div>
  );
}