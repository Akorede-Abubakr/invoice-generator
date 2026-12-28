import type { User } from '@supabase/supabase-js'
import { Link } from 'react-router'
import { Closing } from '../components/Closing'
import { PageIntro } from '../components/PageIntro'

const ROWS = [
  ['Choose this if', 'You work for yourself', 'You have staff'],
  ['Name on your documents', 'Your business name, or your own', 'Your organization’s name'],
  ['We ask for', 'Business name, country, phone number', 'The same, plus number of staff'],
  ['For example', 'Freelancer, market trader, tutor, repairer', 'Shop, agency, clinic, school, charity'],
]

export default function Business({ user }: { user?: User }) {
  return (
    <>
      <PageIntro title="For one person or a whole team">You choose when you register. Either way, your business name goes on each invoice and receipt.</PageIntro>
      <section className="shell py-14 sm:py-20">
        <h2 className="text-3xl font-bold sm:text-4xl">Individual or organization?</h2>
        {/* Below sm each row stacks, with the column name repeated beside its value. */}
        <table className="mt-8 w-full text-left text-lg max-sm:block">
          <thead className="max-sm:sr-only">
            <tr className="font-display text-2xl">
              <td />
              <th scope="col" className="bg-tint p-5">Individual</th>
              <th scope="col" className="bg-band-rose p-5">Organization</th>
            </tr>
          </thead>
          <tbody className="max-sm:grid max-sm:gap-8">
            {ROWS.map(([label, individual, organization]) => (
              <tr key={label} className="align-top max-sm:grid sm:border-t sm:border-ink/20">
                <th scope="row" className="py-3 pr-5 font-semibold sm:w-1/4 sm:py-5">{label}</th>
                <td className="bg-tint p-4 sm:w-3/8 sm:p-5"><strong className="block sm:hidden">Individual</strong>{individual}</td>
                <td className="bg-band-rose p-4 sm:p-5"><strong className="block sm:hidden">Organization</strong>{organization}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!user && (
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/register?type=individual" className="btn-line">Register as an individual</Link>
            <Link to="/register?type=organization" className="btn-line">Register an organization</Link>
          </div>
        )}
      </section>
      <Closing user={user} />
    </>
  )
}
