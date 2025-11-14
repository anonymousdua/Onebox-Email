import { Client } from '@elastic/elasticsearch';

const client = new Client({ node: 'http://localhost:9200' });

export const initEmailIndex = async () => {
  await client.indices.create({
    index: 'emails',
    body: {
      mappings: {
        properties: {
          id: { type: 'keyword' },
          account_id: { type: 'keyword' },
          from: { type: 'text' },
          subject: { type: 'text' },
          body: { type: 'text' },
          date: { type: 'date' },
          folder: { type: 'keyword' },
          category: { type: 'keyword' }
        }
      }
    }
  }, { ignore: [400] }); // ignore if exists
};

export const indexEmail = async (email: any) => {
  await client.index({
    index: 'emails',
    id: email.id,
    document: email
  });
};

export const searchEmails = async (query: string, account_id?: string, folder?: string) => {
  const must: any[] = [];

  if (query) {
    must.push({
      multi_match: {
        query,
        fields: ['subject^2', 'body', 'from']
      }
    });
  }

  if (account_id) must.push({ term: { account_id } });
  if (folder) must.push({ term: { folder } });

  const result = await client.search({
    index: 'emails',
    body: {
      query: must.length ? { bool: { must } } : { match_all: {} },
      sort: [{ date: { order: 'desc' } }]
    }
  });

  return result.hits.hits.map((hit: any) => hit._source);
};