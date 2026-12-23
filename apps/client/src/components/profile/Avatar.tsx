import styles from './Avatar.module.css';

interface AvatarProps {
  /** `av-01`…`av-24`; anything else shows the letter */
  avatarId: string | null | undefined;
  /** The text the letter comes from: the account's own name, or another learner's initials */
  name: string | undefined;
  size?: 'sm' | 'md' | 'lg';
  /** Show the whole text rather than its first letter (another learner's initials) */
  initials?: boolean;
}

/** A learner's picture: the chosen pixel avatar, or the letter. Decorative: the name is beside it */
export function Avatar({ avatarId, name, size = 'sm', initials = false }: AvatarProps) {
  const cls = `${styles.avatar} ${styles[size]}`;
  if (avatarId && /^av-\d\d$/.test(avatarId)) {
    return <img src={`/avatars/${avatarId}.svg`} alt="" className={cls} data-avatar={avatarId} />;
  }
  const text = initials ? (name ?? '?') : (name?.charAt(0).toUpperCase() ?? '?');
  return (
    <span className={`${cls} ${styles.letter}`} aria-hidden="true">
      {text || '?'}
    </span>
  );
}
