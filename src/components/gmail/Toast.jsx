export default function Toast({ message }) {
  return <div className={'toast' + (message ? '' : ' hidden')}>{message}</div>;
}
