import {defineField, defineType} from 'sanity'

export const landingPageSectionType = defineType({
  name: 'landingPageSection',
  title: 'Landing Page Section',
  type: 'document',
  fields: [
    defineField({
      name: 'page',
      title: 'Page',
      type: 'string',
      description: 'Which marketing page this section belongs to',
      options: {
        list: [
          {title: 'Home', value: 'home'},
          {title: 'Solutions: Business', value: 'solutions/business'},
          {title: 'Solutions: Finance', value: 'solutions/finance'},
          {title: 'Solutions: Legal', value: 'solutions/legal'},
          {title: 'Solutions: Insurance', value: 'solutions/insurance'},
          {title: 'Solutions: Consulting', value: 'solutions/consulting'},
          {title: 'Solutions: Marketing', value: 'solutions/marketing'},
          {title: 'Solutions: Real Estate', value: 'solutions/real-estate'},
          {title: 'Solutions: Commercial Real Estate', value: 'solutions/commercial-real-estate'},
          {title: 'Pricing', value: 'pricing'},
          {title: 'Security', value: 'security'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers render first',
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: 'heading',
      type: 'string',
    }),
    defineField({
      name: 'subheading',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'body',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'cta',
      title: 'Call to Action',
      type: 'object',
      fields: [
        defineField({name: 'label', type: 'string'}),
        defineField({name: 'href', type: 'string'}),
      ],
    }),
    defineField({
      name: 'image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', subtitle: 'page', media: 'image'},
    prepare({title, subtitle, media}) {
      return {title: title || '(no heading)', subtitle, media}
    },
  },
})
