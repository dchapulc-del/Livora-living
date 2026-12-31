import { Link, type LinkProps } from 'react-router-dom'
import { useLocalePath } from '../i18n/useLocalePath'

type LocaleLinkProps = Omit<LinkProps, 'to'> & {
  to: string
}

export function LocaleLink({ to, ...props }: LocaleLinkProps) {
  const localePath = useLocalePath()
  return <Link to={localePath(to)} {...props} />
}
