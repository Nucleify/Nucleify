import { computed, provide } from 'vue'
import { defaultCanonicalUrl } from '../../../utils/web_origin'
import { FIELD_PLACEHOLDERS_KEY } from '../../cms/field_placeholders'
import type { DocumentFormProps } from './types'

export function provideFieldPlaceholders(props: DocumentFormProps) {
  provide(
    FIELD_PLACEHOLDERS_KEY,
    computed(() => ({
      canonical: defaultCanonicalUrl(
        props.collection || 'pages',
        props.modelValue.locale,
        props.modelValue.slug
      ),
    }))
  )
}
