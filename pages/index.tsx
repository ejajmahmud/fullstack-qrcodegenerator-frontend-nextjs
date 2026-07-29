import Seo from '@/components/common/utils/seo';
import { ICommon } from '@/typings/typings';
import Title from 'components/titleSection';
import type { NextPage } from 'next';
import Link from 'next/link';

const Home: NextPage<{ seo: ICommon['seo'] }> = () => {
  // Ceci est à supprimer
  const seo = {
    metaTitle: 'Accueil - NOM DU SITE',
    metaDescription: 'Accueil',
  };
  return (
    <main>
      <Seo seo={seo} />
      <div className="fixed right-4 top-4 z-50">
        <Link
          href="/admin"
          className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow-lg transition-colors duration-200 hover:bg-blue-700"
        >
          لوحة الإدارة
        </Link>
      </div>
      <Title title={'Enter your text'} typeOfInput={'text'} />
    </main>
  );
};

export default Home;
