import { sourceIndexes } from '#lib/server/db/schema.ts';

export type SourceIndex = typeof sourceIndexes.$inferSelect;

export type SourceIndexInsert = typeof sourceIndexes.$inferInsert;

export type SourceIndexCreateInput = Pick<
	SourceIndex,
	'url' | 'label' | 'libraryUrl' | 'dataProxyUrl'
>;

export type SourceIndexUpdateInput = SourceIndexCreateInput;

export type SourceIndexDbUpdateInput = Pick<
	SourceIndex,
	'url' | 'label' | 'libraryUrl' | 'dataProxyUrl' | 'updatedAt'
>;
